from datetime import datetime
import uuid
from services.session_service import SessionService
from services.activity_log_service import ActivityLogService
from services.database_service import (
    save_session_to_db, 
    save_pending_payment, 
    load_pending_payments, 
    remove_pending_payment
)
from utils.formatters import format_duration

# In-memory storage for payments
payment_data = {}

def restore_payments_from_db():
    """Restore pending payments from database on startup"""
    global payment_data
    
    try:
        loaded_payments = load_pending_payments()
        payment_data = loaded_payments
        
        if payment_data:
            print(f"Restored {len(payment_data)} pending payment(s)")
        else:
            print("No pending payments to restore")
            
    except Exception as e:
        print(f"ERROR: Failed to restore payments from database: {e}")

class PaymentService:
    @staticmethod
    def create_payment(table_id, payment_method):
        """Create payment data for QR code generation"""
        print(f"DEBUG: Creating payment for table {table_id}, method: {payment_method}")
        
        session_data = SessionService.get_active_session(table_id)
        if not session_data:
            raise ValueError('Invalid table or no active session')
        
        if session_data.get('status') != 'ended':
            raise ValueError('Session not ended yet')
        
        # Check if payment method is already confirmed (for GCash/Maya only)
        confirmed_method = session_data.get('confirmed_payment_method')
        if confirmed_method and confirmed_method != payment_method and confirmed_method in ['gcash', 'maya']:
            raise ValueError(f'Payment method already confirmed as {confirmed_method.upper()}. Cannot change payment method.')
        
        # IMPROVED: If the same method is already confirmed, create a real payment entry
        if confirmed_method == payment_method and payment_method in ['gcash', 'maya']:
            print(f"DEBUG: Payment method {payment_method} already confirmed for table {table_id}, creating confirmed payment entry")
            
            # Generate unique payment ID for the confirmed payment
            payment_id = str(uuid.uuid4())
            
            # Store payment data with confirmed status
            payment_data[payment_id] = {
                'id': payment_id,
                'table_id': table_id,
                'amount': session_data['total_amount'],
                'payment_method': payment_method,
                'status': 'confirmed',  # Already confirmed
                'created_at': datetime.now(),
                'confirmed_at': datetime.now(),  # Mark as confirmed
                'duration': session_data['duration_minutes'],
                'session_time': session_data.get('session_time', format_duration(session_data['duration_minutes']))
            }
            
            # Persist to database
            save_pending_payment(payment_id, payment_data[payment_id])
            
            return {
                'payment_id': payment_id,
                'amount': session_data['total_amount'],
                'table_id': table_id,
                'already_confirmed': True  # Flag to indicate this is already confirmed
            }
        
        # Generate unique payment ID for new payments
        payment_id = str(uuid.uuid4())
        
        # Store payment data
        payment_data[payment_id] = {
            'id': payment_id,
            'table_id': table_id,
            'amount': session_data['total_amount'],
            'payment_method': payment_method,
            'status': 'pending',
            'created_at': datetime.now(),
            'duration': session_data['duration_minutes'],
            'session_time': session_data.get('session_time', format_duration(session_data['duration_minutes']))
        }
        
        # Persist to database
        save_pending_payment(payment_id, payment_data[payment_id])
        
        print(f"DEBUG: Payment created - ID: {payment_id}, Amount: {session_data['total_amount']}, Duration: {session_data['duration_minutes']} mins")
        
        return {
            'payment_id': payment_id,
            'amount': session_data['total_amount'],
            'table_id': table_id
        }

    @staticmethod
    def get_payment(payment_id):
        """Get payment details"""
        if payment_id not in payment_data:
            raise ValueError('Payment not found')
        
        return payment_data[payment_id]

    @staticmethod
    def confirm_payment(payment_id, action):
        """Confirm or cancel payment from mobile device"""
        if payment_id not in payment_data:
            raise ValueError('Payment not found')
        
        payment = payment_data[payment_id]
        payment['status'] = 'confirmed' if action == 'confirm' else 'cancelled'
        payment['confirmed_at'] = datetime.now()
        
        # Persist the update
        save_pending_payment(payment_id, payment)
        
        # When payment is confirmed via GCash or Maya, mark it in the session
        if action == 'confirm' and payment['payment_method'] in ['gcash', 'maya']:
            table_id = payment['table_id']
            SessionService.confirm_payment_method(table_id, payment['payment_method'])
        
        return {
            'status': payment['status'],
            'message': f'Payment {payment["status"]} successfully'
        }

    @staticmethod
    def finalize_payment(payment_id):
        """Finalize payment and save to database"""
        print(f"DEBUG: Finalizing payment {payment_id}")
        
        if payment_id not in payment_data:
            raise ValueError('Payment not found')
        
        payment = payment_data[payment_id]
        table_id = payment['table_id']

        # For cash payments, auto-confirm if still pending
        if payment['payment_method'] == 'cash' and payment['status'] == 'pending':
            payment['status'] = 'confirmed'
            payment['confirmed_at'] = datetime.now()
            
            # Persist the confirmation
            save_pending_payment(payment_id, payment)
            
            print(f"DEBUG: Auto-confirmed cash payment {payment_id}")
        
        if payment['status'] != 'confirmed':
            raise ValueError('Payment not confirmed')
        
        # Get session data and save to database
        session_data = SessionService.get_active_session(table_id)
        if not session_data:
            raise ValueError('Session data not found')
        
        save_session_to_db(session_data, payment)
        
        # Log the payment activity
        payment_method = payment['payment_method'].upper()
        amount = payment['amount']
        ActivityLogService.log_activity(
            action=f"Payment completed for Table {table_id} via {payment_method} (₱{amount:.2f})",
            activity_type='Payment',
            table_id=table_id,
            details=f"Method: {payment_method}, Amount: ₱{amount:.2f}"
        )
        
        # Notify ESP32 that payment is completed
        from services.mqtt_service import mqtt_service
        if mqtt_service:
            status_topic = f"billiards/table/{table_id}/status"
            mqtt_service.client.publish(status_topic, "payment_completed")
            print(f"DEBUG: Sent payment_completed to {status_topic}")
        
        # Clean up from persistence
        remove_pending_payment(payment_id)
        
        # Clean up from memory
        SessionService.cleanup_session(table_id)
        del payment_data[payment_id]
        
        print(f"DEBUG: Payment {payment_id} finalized and session cleaned up")
        
        return {'message': 'Payment finalized successfully'}

    @staticmethod
    def cleanup_payment(payment_id):
        """Remove payment from payment_data"""
        if payment_id in payment_data:
            # Remove from database persistence
            remove_pending_payment(payment_id)
            
            # Remove from memory
            del payment_data[payment_id]
            print(f"DEBUG: Cleaned up payment {payment_id}")