from datetime import datetime, timedelta
from utils.pricing import calculate_price
from utils.formatters import format_session_time, calculate_elapsed_time
from services.database_service import (
    save_session_to_db, 
    save_active_session, 
    load_active_sessions, 
    remove_active_session
)

# In-memory storage for active sessions
active_sessions = {}

# MQTT client reference
mqtt_client = None

def set_mqtt_client(client):
    """Set the MQTT client reference for publishing messages"""
    global mqtt_client
    mqtt_client = client
    print("DEBUG: MQTT client reference set in SessionService")

def restore_sessions_from_db():
    """Restore active sessions from database on startup"""
    global active_sessions
    
    try:
        loaded_sessions = load_active_sessions()
        active_sessions = loaded_sessions
        
        if active_sessions:
            print(f"DEBUG: Restored {len(active_sessions)} active session(s)")
            
            # Send MQTT recovery signals to ESP32 devices
            if mqtt_client:
                for table_id, session_data in active_sessions.items():
                    status_topic = f"billiards/table/{table_id}/status"
                    
                    if session_data.get('status') == 'active':
                        # Resume active timer
                        mqtt_client.publish(status_topic, "resume_timer")
                        print(f"DEBUG: Sent resume_timer to table {table_id}")
                    elif session_data.get('status') == 'ended':
                        # Session was ended, waiting for payment
                        mqtt_client.publish(status_topic, "payment_pending")
                        print(f"DEBUG: Sent payment_pending to table {table_id}")
            else:
                print("WARNING: MQTT client not available for recovery signals")
        else:
            print("DEBUG: No active sessions to restore")
            
    except Exception as e:
        print(f"ERROR: Failed to restore sessions from database: {e}")

class SessionService:
    @staticmethod
    def get_all_tables_status():
        """Get status of all tables (1-6) with their current session info"""
        tables = []
        for i in range(1, 7):  # Tables 1-6
            table_data = {
                'id': i,
                'name': f'Table {i}',
                'session': '0:00:00',
                'status': 'Vacant'
            }
            
            # Check if table has active session
            if i in active_sessions:
                session_data = active_sessions[i]
                
                # Check if session is ended (waiting for payment)
                if session_data.get('status') == 'ended':
                    table_data['session'] = session_data.get('session_time', '0:00:00')
                    table_data['status'] = 'Done'  # This will show the READY indicator
                    # Add payment method info if confirmed
                    table_data['confirmed_payment_method'] = session_data.get('confirmed_payment_method')
                else:
                    # Session is still active
                    elapsed_info = calculate_elapsed_time(session_data['start_time'])
                    table_data['session'] = elapsed_info['formatted_time']
                    table_data['status'] = 'In Session'
            
            tables.append(table_data)
        
        # Only log when there are active sessions (less spam)
        if active_sessions:
            print(f"Active Tables: {list(active_sessions.keys())}")
        
        return tables

    @staticmethod
    def start_session(table_id):
        """Start a new session for a table"""
        print(f"DEBUG: Starting session for table {table_id}")
        
        if table_id in active_sessions:
            raise ValueError('Session already active for this table')
        
        # Start new session
        start_time = datetime.now()
        active_sessions[table_id] = {
            'start_time': start_time,
            'table_id': table_id,
            'status': 'active'
        }
        
        # Persist to database
        save_active_session(table_id, active_sessions[table_id])
        
        print(f"DEBUG: Session started for table {table_id}. Active sessions: {list(active_sessions.keys())}")
        
        # Send MQTT message to ESP32 to start the timer
        if mqtt_client:
            try:
                status_topic = f"billiards/table/{table_id}/status"
                message = "start_timer"
                mqtt_client.publish(status_topic, message)
                print(f"DEBUG: Sent MQTT message '{message}' to {status_topic}")
            except Exception as e:
                print(f"ERROR: Failed to send MQTT message: {e}")
        else:
            print("WARNING: MQTT client not available, cannot send start signal to ESP32")
        
        return {
            'table_id': table_id,
            'start_time': start_time.isoformat()
        }

    @staticmethod
    def end_session(table_id):
        """End an active session for a table"""
        print(f"DEBUG: Ending session for table {table_id}")
        print(f"DEBUG: Current active_sessions: {active_sessions}")
        
        if table_id not in active_sessions:
            raise ValueError('No active session for this table')
        
        # Calculate session details
        session_data = active_sessions[table_id]
        end_time = datetime.now()
        start_time = session_data['start_time']
        
        # Calculate duration using utility function
        elapsed_info = calculate_elapsed_time(start_time, end_time)
        duration_seconds = elapsed_info['duration_seconds']
        duration_minutes = elapsed_info['duration_minutes']
        
        # Minimum billing is 1 minute
        billing_duration_minutes = max(duration_minutes, 1)
        total_amount = calculate_price(billing_duration_minutes)
        session_time_string = elapsed_info['formatted_time']
        
        # Store session data for payment - IMPORTANT: Keep all the data
        active_sessions[table_id].update({
            'end_time': end_time,
            'duration_minutes': billing_duration_minutes,  # For billing
            'actual_duration_seconds': duration_seconds,    # For display
            'total_amount': total_amount,
            'status': 'ended',
            'session_time': session_time_string  # Store actual formatted time
        })
        
        # Persist updated session to database
        save_active_session(table_id, active_sessions[table_id])
        
        print(f"DEBUG: Session ended for table {table_id}.")
        print(f"DEBUG: Start time: {start_time}")
        print(f"DEBUG: End time: {end_time}")
        print(f"DEBUG: Actual duration: {duration_seconds} seconds")
        print(f"DEBUG: Billing duration: {billing_duration_minutes} minutes")
        print(f"DEBUG: Total amount: {total_amount}")
        print(f"DEBUG: Session time string: {session_time_string}")
        print(f"DEBUG: Updated session data: {active_sessions[table_id]}")
        
        # Send MQTT message to ESP32 to end the timer
        if mqtt_client:
            try:
                status_topic = f"billiards/table/{table_id}/status"
                message = "end_timer"
                mqtt_client.publish(status_topic, message)
                print(f"DEBUG: Sent MQTT message '{message}' to {status_topic}")
            except Exception as e:
                print(f"ERROR: Failed to send MQTT message: {e}")
        else:
            print("WARNING: MQTT client not available, cannot send stop signal to ESP32")
        
        return {
            'table_id': table_id,
            'duration_minutes': billing_duration_minutes,
            'total_amount': total_amount,
            'session_time': session_time_string
        }

    @staticmethod
    def get_session_details(table_id):
        """Get detailed session information for a specific table"""
        print(f"DEBUG: get_session_details called for table {table_id}")
        print(f"DEBUG: Current active_sessions: {active_sessions}")
        
        if table_id not in active_sessions:
            print(f"DEBUG: No session found for table {table_id}")
            raise ValueError('No active session for this table')
        
        session_data = active_sessions[table_id]
        print(f"DEBUG: Session data found: {session_data}")
        
        # Prepare response data
        response_data = {
            'table_id': table_id,
            'start_time': session_data['start_time'].isoformat(),
            'end_time': session_data.get('end_time').isoformat() if session_data.get('end_time') else None,
            'duration_minutes': session_data.get('duration_minutes', 0),
            'total_amount': session_data.get('total_amount', 0),
            'status': session_data.get('status', 'active'),
            'session_time': session_data.get('session_time', format_session_time(session_data.get('duration_minutes', 0) * 60)),
            'confirmed_payment_method': session_data.get('confirmed_payment_method')
        }
        
        print(f"DEBUG: Returning session details: {response_data}")
        return response_data
    
    @staticmethod
    def get_active_session_price(table_id):
        """Get real-time price calculation for an ACTIVE session"""
        print(f"DEBUG: get_active_session_price called for table {table_id}")
        
        if table_id not in active_sessions:
            raise ValueError('No active session for this table')
        
        session_data = active_sessions[table_id]
        
        # Only calculate for active sessions
        if session_data.get('status') != 'active' and session_data.get('status') != 'ended':
            raise ValueError('Session is not active')
        
        # Calculate real-time duration and price
        elapsed_info = calculate_elapsed_time(session_data['start_time'])
        duration_minutes = elapsed_info['duration_minutes']
        billing_duration_minutes = max(duration_minutes, 1)  # Minimum 1 minute billing
        current_price = calculate_price(billing_duration_minutes)
        
        response_data = {
            'table_id': table_id,
            'start_time': session_data['start_time'].isoformat(),
            'duration_minutes': billing_duration_minutes,
            'total_amount': current_price,
            'session_time': elapsed_info['formatted_time'],
            'status': 'active'
        }
        
        print(f"DEBUG: Returning active session price: {response_data}")
        return response_data

    @staticmethod
    def cleanup_session(table_id):
        """Remove session from active sessions after completion"""
        if table_id in active_sessions:
            # Remove from database persistence
            remove_active_session(table_id)
            
            # Remove from memory
            del active_sessions[table_id]
            print(f"DEBUG: Cleaned up session for table {table_id}")

    @staticmethod
    def confirm_payment_method(table_id, payment_method):
        """Confirm payment method for a session"""
        if table_id in active_sessions:
            active_sessions[table_id]['confirmed_payment_method'] = payment_method
            
            # Persist the update
            save_active_session(table_id, active_sessions[table_id])
            
            print(f"DEBUG: Payment method {payment_method} confirmed for table {table_id}")

    @staticmethod
    def get_active_session(table_id):
        """Get active session data for a table"""
        return active_sessions.get(table_id)
    
    @staticmethod
    def create_session_from_esp32(table_id, start_time):
        """
        Create backend session from ESP32 state report
        This is called when ESP32 reports it has an active session but backend doesn't
        """
        if table_id in active_sessions:
            # Session already exists in backend
            print(f"DEBUG: Backend session already exists for table {table_id}, skipping creation")
            return
        
        # Create new session to match ESP32 state
        active_sessions[table_id] = {
            'start_time': start_time,
            'table_id': table_id,
            'status': 'active'
        }
        
        # Persist to database
        save_active_session(table_id, active_sessions[table_id])
        
        print(f"DEBUG: Backend session created from ESP32 for table {table_id}")
        print(f"DEBUG: Start time (reconstructed): {start_time}")
        print(f"DEBUG: Session data: {active_sessions[table_id]}")

    @staticmethod
    def revert_to_active(table_id):
        """
        Revert session from 'ended' back to 'active' (ESP32 override)
        This is called when backend thinks session ended but ESP32 is still running
        """
        if table_id not in active_sessions:
            print(f"WARNING: Cannot revert - no session found for table {table_id}")
            return
        
        session_data = active_sessions[table_id]
        
        # Only revert if session was in 'ended' state
        if session_data.get('status') != 'ended':
            print(f"DEBUG: Session for table {table_id} is not in 'ended' state, no revert needed")
            return
        
        # Revert to active state - remove end-related data
        active_sessions[table_id]['status'] = 'active'
        
        # Remove end-time related fields
        if 'end_time' in active_sessions[table_id]:
            del active_sessions[table_id]['end_time']
        if 'duration_minutes' in active_sessions[table_id]:
            del active_sessions[table_id]['duration_minutes']
        if 'actual_duration_seconds' in active_sessions[table_id]:
            del active_sessions[table_id]['actual_duration_seconds']
        if 'total_amount' in active_sessions[table_id]:
            del active_sessions[table_id]['total_amount']
        if 'session_time' in active_sessions[table_id]:
            del active_sessions[table_id]['session_time']
        
        # Persist the reverted state
        save_active_session(table_id, active_sessions[table_id])
        
        print(f"DEBUG: Session reverted to active for table {table_id}")
        print(f"DEBUG: Updated session data: {active_sessions[table_id]}")

    @staticmethod
    def end_session_with_duration(table_id, duration_seconds):
        """
        End session with explicit duration from ESP32
        This is called when ESP32 reports the session ended with a specific duration
        """
        if table_id not in active_sessions:
            print(f"WARNING: Cannot end session - no active session for table {table_id}")
            # Create a minimal session record for consistency
            # ESP32 says it ended, so we should record it even if backend didn't know
            print(f"DEBUG: Creating ended session record from ESP32 data")
            
            # Estimate start time based on duration
            estimated_start_time = datetime.now() - timedelta(seconds=duration_seconds)
            
            active_sessions[table_id] = {
                'start_time': estimated_start_time,
                'table_id': table_id,
                'status': 'ended'
            }
        
        session_data = active_sessions[table_id]
        
        # If session was already ended, don't re-end it
        if session_data.get('status') == 'ended':
            print(f"DEBUG: Session for table {table_id} already ended, updating duration")
        
        end_time = datetime.now()
        start_time = session_data['start_time']
        
        # Use ESP32's duration (it's the source of truth)
        duration_minutes = max(duration_seconds // 60, 1)  # Minimum 1 minute billing
        total_amount = calculate_price(duration_minutes)
        session_time_string = format_session_time(duration_seconds)
        
        # Update session with end data
        active_sessions[table_id].update({
            'end_time': end_time,
            'duration_minutes': duration_minutes,
            'actual_duration_seconds': duration_seconds,
            'total_amount': total_amount,
            'status': 'ended',
            'session_time': session_time_string
        })
        
        # Persist to database
        save_active_session(table_id, active_sessions[table_id])
        
        print(f"DEBUG: Session ended with ESP32 duration for table {table_id}")
        print(f"DEBUG: ESP32 duration: {duration_seconds} seconds ({duration_minutes} minutes)")
        print(f"DEBUG: Total amount: {total_amount}")
        print(f"DEBUG: Session time string: {session_time_string}")
        print(f"DEBUG: Updated session data: {active_sessions[table_id]}")