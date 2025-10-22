import paho.mqtt.client as mqtt
import json
import threading
from datetime import datetime, timedelta
from services.session_service import SessionService, set_mqtt_client

class MQTTService:
    def __init__(self, broker_host='localhost', broker_port=1883):
        self.broker_host = broker_host
        self.broker_port = broker_port
        self.client = mqtt.Client()
        self.processing_button_action = {}  # Track which actions we're processing
        self.setup_client()
        
    def setup_client(self):
        """Setup MQTT client callbacks"""
        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message
        
    def on_connect(self, client, userdata, flags, rc):
        """Callback for when client connects to broker"""
        if rc == 0:
            print("MQTT: Connected to broker successfully")
            # Subscribe to all table topics
            client.subscribe("billiards/table/+/button")
            client.subscribe("billiards/table/+/state_report")
            print("MQTT: Subscribed to billiards/table/+/button")
            print("MQTT: Subscribed to billiards/table/+/state_report")
            
            # Pass the MQTT client to SessionService so it can publish messages
            set_mqtt_client(client)
            
            # Request state from all ESP32 devices after backend reconnects
            for table_id in range(1, 7):
                status_topic = f"billiards/table/{table_id}/status"
                client.publish(status_topic, "request_state")
                print(f"MQTT: Requested state from table {table_id}")
        else:
            print(f"MQTT: Failed to connect, return code {rc}")
            
    def on_message(self, client, userdata, msg):
        """Handle incoming MQTT messages from ESP32"""
        try:
            topic = msg.topic
            payload = msg.payload.decode('utf-8')
            print(f"MQTT: Received message on {topic}: {payload}")
            
            topic_parts = topic.split('/')
            if len(topic_parts) >= 3 and topic_parts[0] == 'billiards' and topic_parts[1] == 'table':
                table_id = int(topic_parts[2])
                topic_type = topic_parts[3] if len(topic_parts) >= 4 else ''
                
                # Handle state reports from ESP32 (ESP32 is source of truth)
                if topic_type == 'state_report':
                    print(f"MQTT: Processing state report from table {table_id}")
                    self.handle_state_report(table_id, payload)
                    return
                
                # Handle button presses from ESP32
                try:
                    message_data = json.loads(payload)
                    action = message_data.get('action')
                except json.JSONDecodeError:
                    action = payload.strip().lower()
                
                # Check if this is a response to our own command (prevent loop)
                action_key = f"{table_id}_{action}"
                if self.processing_button_action.get(action_key):
                    print(f"MQTT: Ignoring echo - this is response to our own command")
                    self.processing_button_action[action_key] = False
                    return
                
                print(f"MQTT: Processing action '{action}' for table {table_id}")
                
                if action == 'start':
                    try:
                        # ESP32 already started the timer, backend just records it
                        result = SessionService.start_session(table_id)
                        print(f"MQTT: Backend recorded session start for table {table_id}")
                    except ValueError as e:
                        print(f"MQTT: Cannot start session for table {table_id}: {e}")
                        
                elif action == 'end':
                    try:
                        # ESP32 already ended the timer, backend just records it
                        result = SessionService.end_session(table_id)
                        print(f"MQTT: Backend recorded session end for table {table_id}")
                    except ValueError as e:
                        print(f"MQTT: Cannot end session for table {table_id}: {e}")
                        
                else:
                    print(f"MQTT: Unknown action '{action}' for table {table_id}")
            else:
                print(f"MQTT: Invalid topic format: {topic}")
                
        except Exception as e:
            print(f"MQTT: Error processing message: {e}")
    
    def handle_state_report(self, table_id, payload):
        """
        Handle state reports from ESP32 (ESP32 is source of truth)
        This syncs backend state FROM ESP32, not the other way around
        """
        try:
            state_data = json.loads(payload)
            esp32_state = state_data.get('state')
            counter = state_data.get('counter', 0)
            final_time = state_data.get('final_time', 0)
            counting = state_data.get('counting', False)
            
            print(f"MQTT: ESP32 Table {table_id} reports state: {esp32_state}, counter: {counter}s")
            
            backend_session = SessionService.get_active_session(table_id)
            
            # Case 1: ESP32 has active session, backend doesn't
            if esp32_state == 'active' and not backend_session:
                print(f"MQTT: Syncing backend with ESP32 active session (table {table_id})")
                
                # Reconstruct start_time based on ESP32's counter
                # ESP32 says "I've been running for {counter} seconds"
                start_time = datetime.now() - timedelta(seconds=counter)
                
                # Create backend session to match ESP32
                SessionService.create_session_from_esp32(table_id, start_time)
                print(f"MQTT: Backend session created for table {table_id} (synced from ESP32)")
            
            # Case 2: ESP32 has active session, backend has different state
            elif esp32_state == 'active' and backend_session:
                backend_status = backend_session.get('status')
                
                if backend_status == 'ended':
                    # Backend thinks session ended, but ESP32 still running
                    # Trust ESP32, revert backend to active
                    print(f"MQTT: WARNING - Backend/ESP32 mismatch. Trusting ESP32 (table {table_id})")
                    SessionService.revert_to_active(table_id)
                elif backend_status == 'active':
                    # Both agree session is active, all good
                    print(f"MQTT: Backend and ESP32 in sync (table {table_id})")
            
            # Case 3: ESP32 reports session done
            elif esp32_state == 'done':
                if backend_session and backend_session.get('status') != 'ended':
                    # Backend doesn't know session ended, sync it
                    print(f"MQTT: ESP32 reports DONE, syncing backend (table {table_id})")
                    SessionService.end_session_with_duration(table_id, final_time)
                else:
                    print(f"MQTT: Session already ended in backend (table {table_id})")
            
            # Case 4: ESP32 reports vacant
            elif esp32_state == 'vacant':
                if backend_session:
                    # Backend has session but ESP32 doesn't (shouldn't happen often)
                    print(f"MQTT: WARNING - Backend has session but ESP32 is vacant (table {table_id})")
                    # Could add cleanup logic here if needed
                else:
                    print(f"MQTT: Both backend and ESP32 agree table is vacant (table {table_id})")
            
        except json.JSONDecodeError:
            print(f"MQTT: Failed to parse state report JSON from table {table_id}")
        except Exception as e:
            print(f"MQTT: Error handling state report: {e}")
    
    def send_start_command(self, table_id):
        """Send start command to ESP32 (called from Flask routes)"""
        action_key = f"{table_id}_start"
        self.processing_button_action[action_key] = True
        
        status_topic = f"billiards/table/{table_id}/status"
        self.client.publish(status_topic, "start_timer")
        print(f"MQTT: Sent start_timer command to table {table_id}")
    
    def send_end_command(self, table_id):
        """Send end command to ESP32 (called from Flask routes)"""
        action_key = f"{table_id}_end"
        self.processing_button_action[action_key] = True
        
        status_topic = f"billiards/table/{table_id}/status"
        self.client.publish(status_topic, "end_timer")
        print(f"MQTT: Sent end_timer command to table {table_id}")
            
    def start(self):
        """Start MQTT client in background thread"""
        def run_mqtt():
            try:
                print(f"MQTT: Connecting to {self.broker_host}:{self.broker_port}")
                self.client.connect(self.broker_host, self.broker_port, 60)
                self.client.loop_forever()
            except Exception as e:
                print(f"MQTT: Connection error: {e}")
        
        # Run MQTT client in background thread
        mqtt_thread = threading.Thread(target=run_mqtt, daemon=True)
        mqtt_thread.start()
        print("MQTT: Service started in background")

# Global MQTT service instance
mqtt_service = None

def init_mqtt_service(broker_host='localhost', broker_port=1883):
    """Initialize and start MQTT service"""
    global mqtt_service
    mqtt_service = MQTTService(broker_host=broker_host, broker_port=broker_port)
    mqtt_service.start()
    return mqtt_service