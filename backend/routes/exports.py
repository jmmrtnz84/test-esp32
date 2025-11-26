from flask import Blueprint, request, jsonify
from datetime import datetime
import pytz
from services.database_service import (
    get_sessions_by_date, 
    mark_sessions_as_exported, 
    get_unsaved_records,
    cleanup_old_exported_sessions
)
from services.activity_log_service import ActivityLogService
from utils.formatters import convert_session_to_dict

exports_bp = Blueprint('exports', __name__)

# Define timezone at module level for consistency
PH_TZ = pytz.timezone('Asia/Manila')

@exports_bp.route('/api/sessions/<int:table_id>/export-daily', methods=['POST'])
def export_daily_sessions(table_id):
    """Export today's sessions and mark them as exported (for daily records)"""
    try:
        # Get today's date in Philippine timezone
        ph_now = datetime.now(PH_TZ)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')
        
        # Get sessions for today that are not exported
        sessions = get_sessions_by_date(table_id, today_str, exported_only=False)
        
        if not sessions:
            return jsonify({'error': 'No sessions found for today'}), 404
        
        # Convert sessions to list of dicts
        sessions_data = []
        total_sales = 0
        session_ids = []
        
        for session in sessions:
            session_dict = convert_session_to_dict(session)
            sessions_data.append(session_dict)
            total_sales += session_dict['total_amount']
            session_ids.append(session_dict['id'])
        
        # Mark sessions as exported ONLY after successful data retrieval
        updated_count = mark_sessions_as_exported(session_ids)
        
        print(f"DEBUG: Marked {updated_count} sessions as exported for table {table_id}")
        
        # Return data for frontend processing
        return jsonify({
            'message': 'Daily sessions exported successfully',
            'sessions': sessions_data,
            'total_sales': total_sales,
            'exported_count': updated_count
        })
    
    except Exception as e:
        print(f"ERROR in export_daily_sessions: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@exports_bp.route('/api/sessions/<int:table_id>/prepare-export', methods=['POST'])
def prepare_daily_export(table_id):
    """Get today's sessions for export WITHOUT marking as exported"""
    try:
        # Get today's date in Philippine timezone
        ph_now = datetime.now(PH_TZ)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')
        
        # Get sessions for today that are not exported (but don't mark them yet)
        sessions = get_sessions_by_date(table_id, today_str, exported_only=False)
        
        if not sessions:
            return jsonify({'error': 'No sessions found for today'}), 404
        
        # Convert sessions to list of dicts
        sessions_data = []
        total_sales = 0
        session_ids = []
        
        for session in sessions:
            session_dict = convert_session_to_dict(session)
            sessions_data.append(session_dict)
            total_sales += session_dict['total_amount']
            session_ids.append(session_dict['id'])
        
        # Return data for frontend processing (WITHOUT marking as exported)
        return jsonify({
            'message': 'Export data prepared successfully',
            'sessions': sessions_data,
            'total_sales': total_sales,
            'session_ids': session_ids,
            'export_count': len(session_ids)
        })
    
    except Exception as e:
        print(f"ERROR in prepare_daily_export: {e}")
        return jsonify({'error': str(e)}), 500

@exports_bp.route('/api/sessions/<int:table_id>/confirm-export', methods=['POST'])
def confirm_daily_export(table_id):
    """Mark sessions as exported after successful download OR just log the export"""
    try:
        data = request.get_json()
        session_ids = data.get('session_ids', [])
        export_type = data.get('export_type', 'Unknown')  # 'PDF' or 'CSV'
        record_date = data.get('record_date')  # Date of export (for previous days)
        action = data.get('action', 'clear')  # 'clear' or 'keep'
        
        if not session_ids:
            return jsonify({'error': 'No session IDs provided'}), 400
        
        # Only mark as exported if action is 'clear'
        updated_count = 0
        if action == 'clear':
            updated_count = mark_sessions_as_exported(session_ids)
        
        # Get current date in Philippine timezone
        ph_now = datetime.now(PH_TZ)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')

        if record_date:
            record_date_obj = datetime.strptime(record_date, '%Y-%m-%d').date()
            is_previous_day = record_date_obj < today
        else:
            # If no record_date provided, assume it's today's records
            is_previous_day = False
            record_date = today_str
            record_date_obj = today
        
        # Log the activity with appropriate message
        action_suffix = ' (Cleared)' if action == 'clear' else ' (Kept)'
        
        if is_previous_day:
            # This is a previous day export (from unsaved records modal)
            formatted_date = record_date_obj.strftime('%B %d, %Y')
            activity_action = f"Saved unsaved daily records for {formatted_date} at Table {table_id} as {export_type}{action_suffix}"
            details = f"Exported {len(session_ids)} sessions from {record_date}"
        else:
            activity_action = f"Saved today's daily records at Table {table_id} as {export_type}{action_suffix}"
            details = f"Exported {len(session_ids)} sessions for {today_str}"
        
        ActivityLogService.log_activity(
            action=activity_action,
            activity_type='Sales',
            table_id=table_id,
            details=details
        )
        
        print(f"DEBUG: Confirmed export for {len(session_ids)} sessions for table {table_id} (action: {action})")
        
        return jsonify({
            'message': f'Successfully processed export with action: {action}',
            'updated_count': updated_count,
            'action': action
        })
        
    except Exception as e:
        print(f"ERROR in confirm_daily_export: {e}")
        return jsonify({'error': str(e)}), 500

@exports_bp.route('/api/sessions/<int:table_id>/prepare-export-date', methods=['POST'])
def prepare_export_by_date(table_id):
    """Get sessions for a specific date for export WITHOUT marking as exported"""
    try:
        data = request.get_json()
        target_date = data.get('date')
        
        if not target_date:
            return jsonify({'error': 'Date is required'}), 400
        
        sessions = get_sessions_by_date(table_id, target_date, exported_only=False)
        
        if not sessions:
            return jsonify({'error': 'No sessions found for the specified date'}), 404
        
        # Convert sessions to list of dicts
        sessions_data = []
        total_sales = 0
        session_ids = []
        
        for session in sessions:
            session_dict = convert_session_to_dict(session)
            sessions_data.append(session_dict)
            total_sales += session_dict['total_amount']
            session_ids.append(session_dict['id'])
        
        return jsonify({
            'message': 'Export data prepared successfully',
            'sessions': sessions_data,
            'total_sales': total_sales,
            'session_ids': session_ids,
            'export_count': len(session_ids),
            'date': target_date
        })
    
    except Exception as e:
        print(f"ERROR in prepare_export_by_date: {e}")
        return jsonify({'error': str(e)}), 500

@exports_bp.route('/api/sessions/<int:table_id>/cleanup-exported', methods=['POST'])
def cleanup_exported_sessions(table_id):
    """Permanently delete exported sessions from database (optional cleanup)"""
    try:
        data = request.get_json()
        days_old = data.get('days_old', 30)  # Default: clean up sessions older than 30 days
        
        deleted_count, cutoff_date = cleanup_old_exported_sessions(table_id, days_old)
        
        return jsonify({
            'message': f'Successfully deleted {deleted_count} old exported sessions',
            'deleted_count': deleted_count,
            'cutoff_date': cutoff_date.strftime('%Y-%m-%d')
        })
        
    except Exception as e:
        print(f"ERROR in cleanup_exported_sessions: {e}")
        return jsonify({'error': str(e)}), 500

@exports_bp.route('/api/sessions/<int:table_id>/check-unsaved', methods=['GET'])
def check_unsaved_records(table_id):
    """Check for unsaved records from previous days"""
    try:
        # Get today's date in Philippine timezone
        ph_now = datetime.now(PH_TZ)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')
        
        unsaved_days = get_unsaved_records(table_id, exclude_date=today_str)
        
        return jsonify({
            'has_unsaved': len(unsaved_days) > 0,
            'unsaved_days': [dict(row) for row in unsaved_days]
        })
        
    except Exception as e:
        print(f"ERROR in check_unsaved_records: {e}")
        return jsonify({'error': str(e)}), 500

# LEGACY COMPATIBILITY ROUTE
@exports_bp.route('/api/sessions/<int:table_id>/export', methods=['POST'])
def export_and_clear_sessions(table_id):
    """Legacy route - redirects to daily export for backward compatibility"""
    print("WARNING: Using legacy export route. Consider updating to /export-daily")
    return export_daily_sessions(table_id)