#include <WiFi.h>
#include <PubSubClient.h>
#include <TM1637Display.h>

// WiFi credentials
const char* ssid = "WIFI_SSID";
const char* password = "WIFI_PASSWORD";

// MQTT Broker settings
const char* mqtt_server = "192.168.1.92";  // Replace with Pi's IP address
const int mqtt_port = 1883; // Default MQTT port

// Table configuration
const int TABLE_ID = 1;
const char* mqtt_client_id = "ESP32_Table_1";  // Make unique for each table

// Hardware pins setup
const int START_BUTTON_PIN = 14;
const int END_BUTTON_PIN = 27;
const int TIMER_CLK_PIN = 18;
const int TIMER_DIO_PIN = 19;

// MQTT topic
String mqtt_topic = "billiards/table/" + String(TABLE_ID) + "/button";

// Hardware objects
WiFiClient espClient;
PubSubClient client(espClient);
TM1637Display timer_display(TIMER_CLK_PIN, TIMER_DIO_PIN);

// Timer variables
bool timer_running = false;
unsigned long start_time = 0;
unsigned long elapsed_seconds = 0;

// Button state tracking for non-blocking debounce
struct ButtonState {
  bool last_reading = HIGH;
  bool current_state = HIGH;
  bool last_state = HIGH;
  unsigned long last_debounce_time = 0;
  bool pressed = false;
};

ButtonState start_button;
ButtonState end_button;

const unsigned long DEBOUNCE_DELAY = 50; // 50ms debounce delay

// Function declarations
bool check_button_press(int button_pin, ButtonState &button_state);
void display_time(unsigned long seconds);

void setup() {
  Serial.begin(115200);
  
  // Hardware pin setup
  pinMode(START_BUTTON_PIN, INPUT_PULLUP);
  pinMode(END_BUTTON_PIN, INPUT_PULLUP);
  
  // Initialize display
  timer_display.setBrightness(0x0a);
  
  // Initial state
  timer_display.showNumberDecEx(0, 0b01000000, true);
  
  // Connect to WiFi
  setup_wifi();
  
  // Setup MQTT
  client.setServer(mqtt_server, mqtt_port);
  
  Serial.println("=================================");
  Serial.println("ESP32 Billiards Ready");
  Serial.println("Table ID: " + String(TABLE_ID));
  Serial.println("MQTT Server: " + String(mqtt_server) + ":" + String(mqtt_port));
  Serial.println("MQTT Topic: " + mqtt_topic);
  Serial.println("Initial State: Timer 00:00");
  Serial.println("=================================");
}

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("");
  Serial.println("✅ WiFi connected successfully!");
  Serial.print("ESP32 IP address: ");
  Serial.println(WiFi.localIP());
}

void reconnect_mqtt() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    
    if (client.connect(mqtt_client_id)) {
      Serial.println(" connected!");
    } else {
      Serial.print(" failed, rc=");
      Serial.print(client.state());
      Serial.println(" retrying in 5 seconds...");
      delay(5000);
    }
  }
}

void publishButtonPress(String action) {
  if (client.connected()) {
    // Create JSON message exactly as your mqtt_service.py expects
    String message = "{\"action\":\"" + action + "\",\"table_id\":" + String(TABLE_ID) + "}";
    
    // Publish to the topic your Flask service is listening to
    if (client.publish(mqtt_topic.c_str(), message.c_str())) {
      Serial.println("📤 SENT: " + message + " to " + mqtt_topic);
    } else {
      Serial.println("❌ Failed to publish message!");
    }
  } else {
    Serial.println("❌ MQTT not connected, cannot send message");
  }
}

bool check_button_press(int button_pin, ButtonState &button_state) {
  // Read the current state of the button
  bool reading = digitalRead(button_pin);
  
  // Check if the reading has changed (noise or actual press/release)
  if (reading != button_state.last_reading) {
    button_state.last_debounce_time = millis();
  }
  
  // Check if enough time has passed since the last change
  if ((millis() - button_state.last_debounce_time) > DEBOUNCE_DELAY) {
    // If the button state has actually changed
    if (reading != button_state.current_state) {
      button_state.current_state = reading;
      
      // Check for button press (transition from HIGH to LOW due to pull-up)
      if (button_state.last_state == HIGH && button_state.current_state == LOW) {
        button_state.last_state = button_state.current_state;
        button_state.last_reading = reading;
        return true; // Button was just pressed
      }
      
      button_state.last_state = button_state.current_state;
    }
  }
  
  button_state.last_reading = reading;
  return false; // No press detected
}

void loop() {
  // Ensure MQTT connection
  if (!client.connected()) {
    reconnect_mqtt();
  }
  client.loop();
  
  // START button logic
  if (check_button_press(START_BUTTON_PIN, start_button) && !timer_running) {
    Serial.println("START BUTTON PRESSED");
    elapsed_seconds = 0;
    timer_display.showNumberDecEx(0, 0b01000000, true); // Show 00:00 with colon
    timer_running = true;
    start_time = millis();
    publishButtonPress("start");
    Serial.println("Timer started");
  }
  
  // END button logic
  if (check_button_press(END_BUTTON_PIN, end_button) && timer_running) {
    Serial.println("END BUTTON PRESSED");
    timer_running = false;
    publishButtonPress("end");
    Serial.println("Timer stopped");
  }
  
  // Timer display logic - This will continue running even when buttons are held
  if (timer_running) {
    unsigned long current_time = millis();
    elapsed_seconds = (current_time - start_time) / 1000;
    display_time(elapsed_seconds);
  }
  
  delay(10); // Reduced delay for more responsive button handling and smoother timer updates
}

void display_time(unsigned long seconds) {
  if (seconds < 3600) {
    // MM:SS mode for the first hour
    int minutes = seconds / 60;
    int secs = seconds % 60;
    int display_value = minutes * 100 + secs;
    timer_display.showNumberDecEx(display_value, 0b01000000, true);
  } else {
    // HH:MM mode after 60 minutes
    int hours = seconds / 3600;
    int minutes = (seconds % 3600) / 60;
    
    if (hours >= 24) {
      hours = 23;
      minutes = 59; // cap at 23:59
    }
    
    int display_value = hours * 100 + minutes;
    timer_display.showNumberDecEx(display_value, 0b01000000, true);
  }
}