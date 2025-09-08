from flask import Blueprint, jsonify, request
from services.database_service import get_sessions_by_table, get_sales_analytics
from utils.formatters import convert_session_to_dict
from db_helpers import get_db_connection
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
            conn = get_db_connection()
            cursor = conn.cursor()
            
            ph_tz = pytz.timezone('Asia/Manila')
            today = datetime.now(ph_tz).date().strftime('%Y-%m-%d')
            
            cursor.execute("""
                SELECT id, table_id, start_time, end_time, duration_minutes, duration_seconds,
                       total_amount, payment_method, status, exported, created_at
                FROM sessions 
                WHERE table_id = ? AND DATE(created_at) = ? AND status = 'completed'
                ORDER BY created_at DESC
            """, (table_id, today))
            
            sessions = cursor.fetchall()
            conn.close()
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