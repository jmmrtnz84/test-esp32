from flask import Blueprint, jsonify, request
from services.activity_log_service import ActivityLogService
from routes.login import login_required
from datetime import datetime
import pytz

activity_log_bp = Blueprint('activity_log', __name__)

# Define timezone at module level for consistency
ph_tz = pytz.timezone('Asia/Manila')

@activity_log_bp.route('/api/activity-logs/today', methods=['GET'])
@login_required
def get_today_activities():
    """Get all activities for today (not exported)"""
    try:
        activities = ActivityLogService.get_today_activities()
        return jsonify({
            'success': True,
            'activities': activities
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Failed to fetch activities: {str(e)}'
        }), 500

@activity_log_bp.route('/api/activity-logs/date/<date>', methods=['GET'])
@login_required
def get_activities_by_date(date):
    """Get activities for a specific date"""
    try:
        activities = ActivityLogService.get_activities_by_date(date)
        return jsonify({
            'success': True,
            'activities': activities,
            'date': date
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Failed to fetch activities: {str(e)}'
        }), 500

@activity_log_bp.route('/api/activity-logs/recent', methods=['GET'])
@login_required
def get_recent_activities():
    """Get recent activities with optional limit"""
    try:
        limit = request.args.get('limit', 100, type=int)
        activities = ActivityLogService.get_recent_activities(limit)
        return jsonify({
            'success': True,
            'activities': activities
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Failed to fetch activities: {str(e)}'
        }), 500

@activity_log_bp.route('/api/activity-logs/prepare-export', methods=['POST'])
@login_required
def prepare_activity_log_export():
    """Get today's activity logs for export WITHOUT marking as exported"""
    try:
        # Get today's date in Philippine timezone
        ph_now = datetime.now(ph_tz)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')
        
        print(f"DEBUG prepare_activity_log_export: Current PH time = {ph_now}, Today = {today_str}")
        
        activities = ActivityLogService.get_activities_by_date(today_str, exported_only=False)
        
        if not activities:
            return jsonify({'error': 'No activity logs found for today'}), 404
        
        return jsonify({
            'message': 'Export data prepared successfully',
            'activities': activities,
            'export_count': len(activities),
            'export_date': today_str  # Return the correct PH date to frontend
        })
    
    except Exception as e:
        print(f"ERROR in prepare_activity_log_export: {e}")
        return jsonify({'error': str(e)}), 500

@activity_log_bp.route('/api/activity-logs/prepare-export-date', methods=['POST'])
@login_required
def prepare_export_by_date():
    """Get activity logs for a specific date for export WITHOUT marking as exported"""
    try:
        data = request.get_json()
        target_date = data.get('date')
        
        if not target_date:
            return jsonify({'error': 'Date is required'}), 400
        
        activities = ActivityLogService.get_activities_by_date(target_date, exported_only=False)
        
        if not activities:
            return jsonify({'error': 'No activity logs found for the specified date'}), 404
        
        return jsonify({
            'message': 'Export data prepared successfully',
            'activities': activities,
            'export_count': len(activities),
            'date': target_date
        })
    
    except Exception as e:
        print(f"ERROR in prepare_export_by_date: {e}")
        return jsonify({'error': str(e)}), 500

@activity_log_bp.route('/api/activity-logs/confirm-export', methods=['POST'])
@login_required
def confirm_activity_log_export():
    """Mark activity logs as exported after successful download"""
    try:
        data = request.get_json()
        export_date = data.get('export_date')
        
        if not export_date:
            return jsonify({'error': 'Export date is required'}), 400
        
        updated_count = ActivityLogService.mark_logs_as_exported(export_date)
        
        # Determine if this is today's export or a previous day
        ph_now = datetime.now(ph_tz)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')
        
        export_date_obj = datetime.strptime(export_date, '%Y-%m-%d').date()
        is_previous_day = export_date_obj < today
        
        # Log the export activity
        if is_previous_day:
            formatted_date = export_date_obj.strftime('%B %d, %Y')
            action = f"Saved unsaved activity logs for {formatted_date} as PDF"
            details = f"Exported {updated_count} activity logs from {export_date}"
        else:
            action = f"Saved today's activity logs as PDF"
            details = f"Exported {updated_count} activity logs for {today_str}"
        
        ActivityLogService.log_activity(
            action=action,
            activity_type='System',
            details=details
        )
        
        print(f"DEBUG: Confirmed export for {updated_count} activity logs for {export_date}")
        
        return jsonify({
            'message': f'Successfully marked {updated_count} activity logs as exported',
            'updated_count': updated_count
        })
        
    except Exception as e:
        print(f"ERROR in confirm_activity_log_export: {e}")
        return jsonify({'error': str(e)}), 500

@activity_log_bp.route('/api/activity-logs/check-unsaved', methods=['GET'])
@login_required
def check_unsaved_activity_logs():
    """Check for unsaved activity logs from previous days"""
    try:
        # Get today's date in Philippine timezone
        ph_now = datetime.now(ph_tz)
        today = ph_now.date()
        today_str = today.strftime('%Y-%m-%d')
        
        print(f"DEBUG check_unsaved_activity_logs: Current PH time = {ph_now}, Today = {today_str}")
        
        unsaved_days = ActivityLogService.get_unsaved_logs(exclude_date=today_str)
        
        print(f"DEBUG check_unsaved_activity_logs: Found {len(unsaved_days)} unsaved days (excluding {today_str})")
        
        return jsonify({
            'has_unsaved': len(unsaved_days) > 0,
            'unsaved_days': unsaved_days
        })
        
    except Exception as e:
        print(f"ERROR in check_unsaved_activity_logs: {e}")
        return jsonify({'error': str(e)}), 500