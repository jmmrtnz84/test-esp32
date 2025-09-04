from flask import Blueprint, jsonify
from services.database_service import get_sessions_by_table, get_sales_analytics
from utils.formatters import convert_session_to_dict

sales_bp = Blueprint('sales', __name__)

@sales_bp.route('/api/sessions/<int:table_id>', methods=['GET'])
def get_individual_sessions(table_id):
    """Get individual session records for a specific table - only show non-exported daily sessions"""
    try:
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