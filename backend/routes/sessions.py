from flask import Blueprint, request, jsonify
from services.session_service import SessionService
from services.database_service import init_sessions_db

sessions_bp = Blueprint('sessions', __name__)

# Initialize database on import
init_sessions_db()

@sessions_bp.route('/api/tables', methods=['GET'])
def get_tables():
    """Get all tables with their current status"""
    try:
        tables = SessionService.get_all_tables_status()
        return jsonify(tables)
    except Exception as e:
        print(f"ERROR in get_tables: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/start-session', methods=['POST'])
def start_session():
    """Start a new session for a table"""
    try:
        data = request.get_json()
        print(f"DEBUG: Start session request data: {data}")
        
        table_id = data.get('table_id')
        
        if not table_id:
            return jsonify({'error': 'Table ID is required'}), 400
        
        # Convert to int if it's a string
        table_id = int(table_id)
        
        result = SessionService.start_session(table_id)
        
        return jsonify({
            'message': 'Session started successfully',
            **result
        })
    except ValueError as e:
        print(f"ERROR in start_session: {e}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"ERROR in start_session: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/end-session', methods=['POST'])
def end_session():
    """End an active session for a table"""
    try:
        data = request.get_json()
        print(f"DEBUG: End session request data: {data}")
        
        table_id = data.get('table_id')
        
        if not table_id:
            return jsonify({'error': 'Table ID is required'}), 400
        
        # Convert to int if it's a string
        table_id = int(table_id)
        
        result = SessionService.end_session(table_id)
        
        return jsonify({
            'message': 'Session ended successfully',
            **result
        })
        
    except ValueError as e:
        print(f"ERROR in end_session: {e}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"ERROR in end_session: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/session/<int:table_id>', methods=['GET'])
def get_session_details(table_id):
    """Get detailed session information for a specific table"""
    try:
        session_details = SessionService.get_session_details(table_id)
        return jsonify(session_details)
        
    except ValueError as e:
        print(f"ERROR in get_session_details: {e}")
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        print(f"ERROR in get_session_details: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/session/<int:table_id>/active-price', methods=['GET'])
def get_active_session_price(table_id):
    """Get real-time price for an active session"""
    try:
        price_info = SessionService.get_active_session_price(table_id)
        return jsonify(price_info)
    except ValueError as e:
        print(f"ERROR in get_active_session_price: {e}")
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        print(f"ERROR in get_active_session_price: {e}")
        return jsonify({'error': str(e)}), 500