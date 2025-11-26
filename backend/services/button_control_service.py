from services.database_service import save_button_state, load_button_states
from services.activity_log_service import ActivityLogService

# In-memory storage for button states (table_id -> enabled/disabled)
button_states = {}

# MQTT client reference
mqtt_client = None

def set_mqtt_client_for_buttons(client):
    """Set the MQTT client reference for publishing button control messages"""
    global mqtt_client
    mqtt_client = client
    print("DEBUG: MQTT client reference set in ButtonControlService")

def restore_button_states_from_db():
    """Restore button states from database on startup"""
    global button_states
    
    try:
        loaded_states = load_button_states()
        button_states = loaded_states
        
        if button_states:
            print(f"DEBUG: Restored button states for {len(button_states)} table(s)")
            
            # Send MQTT signals to restore button states on ESP32 devices
            if mqtt_client:
                for table_id, enabled in button_states.items():
                    control_topic = f"billiards/table/{table_id}/button-control"
                    message = "enable" if enabled else "disable"
                    mqtt_client.publish(control_topic, message)
                    print(f"DEBUG: Sent {message} to table {table_id}")
            else:
                print("WARNING: MQTT client not available for button state restoration")
        else:
            # Initialize default states for all tables (1-6) as enabled
            for i in range(1, 7):
                button_states[i] = True
            print("DEBUG: Initialized default button states (all enabled)")
            
    except Exception as e:
        print(f"ERROR: Failed to restore button states from database: {e}")
        # Initialize defaults on error
        for i in range(1, 7):
            button_states[i] = True

class ButtonControlService:
    @staticmethod
    def set_button_state(table_id, enabled, username=None):
        """Enable or disable the button for a specific table"""
        print(f"DEBUG: Setting button state for table {table_id} to {'enabled' if enabled else 'disabled'}")
        
        # Validate table_id
        if table_id < 1 or table_id > 6:
            raise ValueError(f'Invalid table ID: {table_id}')
        
        # Get previous state for logging
        previous_state = button_states.get(table_id, True)
        
        # Update button state
        button_states[table_id] = enabled
        
        # Persist to database
        save_button_state(table_id, enabled)
        
        # Log the activity
        action = f"Button {'enabled' if enabled else 'disabled'} for Table {table_id}"
        details = f"Changed from {'enabled' if previous_state else 'disabled'} to {'enabled' if enabled else 'disabled'}"
        
        ActivityLogService.log_activity(
            action=action,
            activity_type="Session",
            table_id=table_id,
            details=details
        )
        
        # Send MQTT message to ESP32
        if mqtt_client:
            try:
                control_topic = f"billiards/table/{table_id}/button-control"
                message = "enable" if enabled else "disable"
                mqtt_client.publish(control_topic, message)
                print(f"DEBUG: Sent MQTT message '{message}' to {control_topic}")
            except Exception as e:
                print(f"ERROR: Failed to send MQTT message: {e}")
        else:
            print("WARNING: MQTT client not available, cannot send button control signal to ESP32")
        
        return {
            'table_id': table_id,
            'button_enabled': enabled
        }
    
    @staticmethod
    def get_button_state(table_id):
        """Get the current button state for a table"""
        # Default to enabled if not set
        return button_states.get(table_id, True)
    
    @staticmethod
    def get_all_button_states():
        """Get button states for all tables"""
        return button_states.copy()