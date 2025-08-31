from flask import Blueprint, request, jsonify
from services.payment_service import PaymentService
from db_helpers import get_db_connection
from werkzeug.security import check_password_hash

payments_bp = Blueprint('payments', __name__)

def verify_operator_password(password):
    """Verify operator password against database using existing db_helpers"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT password_hash FROM accounts WHERE username = ?", ("sargocsp",))
    account = cursor.fetchone()
    conn.close()
    
    if not account or not check_password_hash(account['password_hash'], password):
        return False
    
    return True

payments_bp = Blueprint('payments', __name__)

@payments_bp.route('/api/create-payment', methods=['POST'])
def create_payment():
    """Create payment data for QR code generation"""
    try:
        data = request.get_json()
        table_id = data.get('table_id')
        payment_method = data.get('payment_method')
        
        if not table_id:
            return jsonify({'error': 'Table ID is required'}), 400
            
        table_id = int(table_id)
        
        result = PaymentService.create_payment(table_id, payment_method)
        return jsonify(result)
        
    except ValueError as e:
        print(f"ERROR in create_payment: {e}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"ERROR in create_payment: {e}")
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/api/payment/<payment_id>', methods=['GET'])
def get_payment(payment_id):
    """Get payment details for the mobile payment page"""
    try:
        payment = PaymentService.get_payment(payment_id)
        return jsonify(payment)
    except ValueError as e:
        print(f"ERROR in get_payment: {e}")
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        print(f"ERROR in get_payment: {e}")
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/api/confirm-payment/<payment_id>', methods=['POST'])
def confirm_payment(payment_id):
    """Confirm payment from mobile device"""
    try:
        data = request.get_json()
        action = data.get('action')  # 'confirm' or 'cancel'
        
        result = PaymentService.confirm_payment(payment_id, action)
        return jsonify(result)
        
    except ValueError as e:
        print(f"ERROR in confirm_payment: {e}")
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        print(f"ERROR in confirm_payment: {e}")
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/api/verify-password', methods=['POST'])
def verify_password():
    """Verify operator password before finalizing payment"""
    try:
        data = request.get_json()
        password = data.get('password')
        
        if not password:
            return jsonify({'error': 'Password is required'}), 400
        
        if not verify_operator_password(password):
            return jsonify({'error': 'Invalid password'}), 401
        
        return jsonify({'message': 'Password verified successfully'})
        
    except Exception as e:
        print(f"ERROR in verify_password: {e}")
        return jsonify({'error': str(e)}), 500

@payments_bp.route('/api/finalize-payment', methods=['POST'])
def finalize_payment():
    """Finalize payment and save to database"""
    try:
        data = request.get_json()
        payment_id = data.get('payment_id')
        
        if not payment_id:
            return jsonify({'error': 'Payment ID is required'}), 400
        
        result = PaymentService.finalize_payment(payment_id)
        return jsonify(result)
        
    except ValueError as e:
        print(f"ERROR in finalize_payment: {e}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"ERROR in finalize_payment: {e}")
        return jsonify({'error': str(e)}), 500