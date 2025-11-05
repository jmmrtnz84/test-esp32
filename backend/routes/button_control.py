from flask import Blueprint, request, jsonify
from services.button_control_service import ButtonControlService

button_control_bp = Blueprint('button_control', __name__)

@button_control_bp.route('/api/table/<int:table_id>/button-state', methods=['POST'])
def set_button_state(table_id):
    """Enable or disable ESP32 button for a specific table"""
    try:
        data = request.get_json()
        enabled = data.get('enabled')
        
        if enabled is None:
            return jsonify({'error': 'enabled field is required (true/false)'}), 400
        
        # Convert to int if it's a string
        table_id = int(table_id)
        
        result = ButtonControlService.set_button_state(table_id, enabled)
        
        return jsonify({
            'message': f'Button {"enabled" if enabled else "disabled"} successfully',
            **result
        })
        
    except ValueError as e:
        print(f"ERROR in set_button_state: {e}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"ERROR in set_button_state: {e}")
        return jsonify({'error': str(e)}), 500

@button_control_bp.route('/api/table/<int:table_id>/button-state', methods=['GET'])
def get_button_state(table_id):
    """Get current button state for a specific table"""
    try:
        table_id = int(table_id)
        state = ButtonControlService.get_button_state(table_id)
        
        return jsonify({
            'table_id': table_id,
            'button_enabled': state
        })
        
    except Exception as e:
        print(f"ERROR in get_button_state: {e}")
        return jsonify({'error': str(e)}), 500