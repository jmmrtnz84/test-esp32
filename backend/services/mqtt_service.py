import paho.mqtt.client as mqtt
import json
import threading
from services.session_service import SessionService, set_mqtt_client

class MQTTService:
    def __init__(self, broker_host='localhost', broker_port=1883):
        self.broker_host = broker_host
        self.broker_port = broker_port
        self.client = mqtt.Client()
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
            print("MQTT: Subscribed to billiards/table/+/button")
            
            # Pass the MQTT client to SessionService so it can publish messages
            set_mqtt_client(client)
        else:
            print(f"MQTT: Failed to connect, return code {rc}")
            
    def on_message(self, client, userdata, msg):
        """Handle incoming MQTT messages from ESP32"""
        try:
            # Decode message
            topic = msg.topic
            payload = msg.payload.decode('utf-8')
            print(f"MQTT: Received message on {topic}: {payload}")
            
            # Parse topic to get table ID
            # Topic format: billiards/table/1/button
            topic_parts = topic.split('/')
            if len(topic_parts) >= 3 and topic_parts[0] == 'billiards' and topic_parts[1] == 'table':
                table_id = int(topic_parts[2])
                
                # Parse message payload
                try:
                    message_data = json.loads(payload)
                    action = message_data.get('action')
                except json.JSONDecodeError:
                    # If not JSON, treat payload as action directly
                    action = payload.strip().lower()
                
                print(f"MQTT: Processing action '{action}' for table {table_id}")
                
                # Call the same functions your Flask routes use
                if action == 'start':
                    try:
                        result = SessionService.start_session(table_id)
                        print(f"MQTT: Started session for table {table_id}")
                    except ValueError as e:
                        print(f"MQTT: Cannot start session for table {table_id}: {e}")
                        
                elif action == 'end':
                    try:
                        result = SessionService.end_session(table_id)
                        print(f"MQTT: Ended session for table {table_id}")
                    except ValueError as e:
                        print(f"MQTT: Cannot end session for table {table_id}: {e}")
                        
                else:
                    print(f"MQTT: Unknown action '{action}' for table {table_id}")
            else:
                print(f"MQTT: Invalid topic format: {topic}")
                
        except Exception as e:
            print(f"MQTT: Error processing message: {e}")
    
    def send_recovery_signals(self, active_sessions):
        """Send recovery signals to ESP32 devices after system restart"""
        if not active_sessions:
            return
        
        print("MQTT: Sending recovery signals to ESP32 devices...")
        
        for table_id, session_data in active_sessions.items():
            status_topic = f"billiards/table/{table_id}/status"
            
            if session_data.get('status') == 'active':
                # Session was active - tell ESP32 to resume timer
                # Send the elapsed time so ESP32 can resume from correct position
                from utils.formatters import calculate_elapsed_time
                elapsed_info = calculate_elapsed_time(session_data['start_time'])
                elapsed_seconds = elapsed_info['duration_seconds']
                
                recovery_message = json.dumps({
                    'action': 'resume_timer',
                    'elapsed_seconds': elapsed_seconds
                })
                
                self.client.publish(status_topic, recovery_message)
                print(f"MQTT RECOVERY: Sent resume_timer to table {table_id} (elapsed: {elapsed_seconds}s)")
                
            elif session_data.get('status') == 'ended':
                # Session ended, waiting for payment
                final_time = session_data.get('actual_duration_seconds', 0)
                
                recovery_message = json.dumps({
                    'action': 'payment_pending',
                    'final_time': final_time
                })
                
                self.client.publish(status_topic, recovery_message)
                print(f"MQTT RECOVERY: Sent payment_pending to table {table_id} (final: {final_time}s)")
            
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