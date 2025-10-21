from flask import Blueprint, jsonify, request
from services.database_service import (
    get_sessions_by_table, 
    get_sessions_by_date_with_export_option, 
    get_sales_analytics,
    hide_previous_weekly_records,
    hide_previous_monthly_records
)
from utils.formatters import convert_session_to_dict
from db_helpers import verify_operator_password
from datetime import datetime
import pytz

sales_bp = Blueprint('sales', __name__)

@sales_bp.route('/api/sessions/<int:table_id>', methods=['GET'])
def get_individual_sessions(table_id):
    """Get individual session records for a specific table"""
    try:
        include_today_exported = request.args.get('include_today_exported', 'false').lower() == 'true'
        
        if include_today_exported:
            # Get today's sessions regardless of export status
            ph_tz = pytz.timezone('Asia/Manila')
            today = datetime.now(ph_tz).date().strftime('%Y-%m-%d')
            sessions = get_sessions_by_date_with_export_option(table_id, today, include_exported=True)
        else:
            sessions = get_sessions_by_table(table_id, exported_only=False)
        
        # Convert to list of dictionaries for JSON response
        sessions_list = []
        for session in sessions:
            sessions_list.append(convert_session_to_dict(session))
        
        total_amount = sum(session['total_amount'] for session in sessions_list)
        
        return jsonify({
            'sessions': sessions_list,
            'total_sessions': len(sessions_list),
            'total_amount': total_amount
        })
        
    except Exception as e:
        print(f"ERROR in get_individual_sessions: {e}")
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/api/sales/<int:table_id>', methods=['GET'])
def get_sales_data(table_id):
    """Get sales data for a specific table - include ALL records for weekly/monthly reports"""
    try:
        analytics_data = get_sales_analytics(table_id)
        return jsonify(analytics_data)
        
    except Exception as e:
        print(f"ERROR in get_sales_data: {e}")
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/api/hide-weekly-records/<int:table_id>', methods=['POST'])
def hide_weekly_records(table_id):
    """Hide previous weekly records from display (keeping current week)"""
    try:
        data = request.get_json()
        password = data.get('password')
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        # Verify password
        if not verify_operator_password(password):
            return jsonify({'error': 'Invalid password'}), 401
        
        # Hide previous weekly records
        result = hide_previous_weekly_records(table_id)
        
        return jsonify({
            'message': 'Previous weekly records hidden from display',
            'hidden_count': result['hidden_count'],
            'current_week_preserved': result['current_week']
        })
        
    except Exception as e:
        print(f"ERROR in hide_weekly_records: {e}")
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/api/hide-monthly-records/<int:table_id>', methods=['POST'])
def hide_monthly_records(table_id):
    """Hide previous monthly records from display (keeping current month)"""
    try:
        data = request.get_json()
        password = data.get('password')
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        # Verify password
        if not verify_operator_password(password):
            return jsonify({'error': 'Invalid password'}), 401
        
        # Hide previous monthly records
        result = hide_previous_monthly_records(table_id)
        
        return jsonify({
            'message': 'Previous monthly records hidden from display',
            'hidden_count': result['hidden_count'],
            'current_month_preserved': result['current_month']
        })
        
    except Exception as e:
        print(f"ERROR in hide_monthly_records: {e}")
        return jsonify({'error': str(e)}), 500