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

// Hardware pins
const int START_BUTTON_PIN = 2;
const int END_BUTTON_PIN = 4;  
const int DISPLAY_CLK_PIN = 18;
const int DISPLAY_DIO_PIN = 19;

// MQTT topic
String mqtt_topic = "billiards/table/" + String(TABLE_ID) + "/button";

// Hardware objects
WiFiClient espClient;
PubSubClient client(espClient);
TM1637Display display(DISPLAY_CLK_PIN, DISPLAY_DIO_PIN);

// Button state tracking for debouncing
bool lastStartState = HIGH;
bool lastEndState = HIGH;
unsigned long lastDebounceTime = 0;
unsigned long debounceDelay = 200;  // 200ms debounce

// Timer variables
bool timer_running = false;
unsigned long start_time = 0;
unsigned long elapsed_seconds = 0;

void setup() {
  Serial.begin(115200);
  
  // Setup button pins with internal pull-up resistors
  pinMode(START_BUTTON_PIN, INPUT_PULLUP);
  pinMode(END_BUTTON_PIN, INPUT_PULLUP);
  
  // Initialize display
  display.setBrightness(0x0f);
  display.showNumberDecEx(0, 0b01000000, true);
  
  // Connect to WiFi
  setup_wifi();
  
  // Setup MQTT
  client.setServer(mqtt_server, mqtt_port);
  
  Serial.println("=================================");
  Serial.println("ESP32 Billiards Ready");
  Serial.println("Table ID: " + String(TABLE_ID));
  Serial.println("MQTT Server: " + String(mqtt_server) + ":" + String(mqtt_port));
  Serial.println("MQTT Topic: " + mqtt_topic);
  Serial.println("Timer Display: 00:00");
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

// Hardware control functions
void update_timer_display() {
  if (timer_running) {
    unsigned long current_time = millis();
    elapsed_seconds = (current_time - start_time) / 1000;
    
    if (elapsed_seconds < 3600) {
      // MM:SS mode for the first hour
      int minutes = elapsed_seconds / 60;
      int seconds = elapsed_seconds % 60;
      
      // Format as MMSS for TM1637 (4 digits)
      int display_value = minutes * 100 + seconds;
      display.showNumberDecEx(display_value, 0b01000000, true);
    } else {
      // HH:MM mode after 60 minutes
      int hours = elapsed_seconds / 3600;
      int minutes = (elapsed_seconds % 3600) / 60;
      
      // Cap at 23:59
      if (hours >= 24) {
        hours = 23;
        minutes = 59;
      }
      
      int display_value = hours * 100 + minutes;
      display.showNumberDecEx(display_value, 0b01000000, true);
    }
  }
}

void loop() {
  // Ensure MQTT connection
  if (!client.connected()) {
    reconnect_mqtt();
  }
  client.loop();
  
  // Read current button states
  bool currentStartState = digitalRead(START_BUTTON_PIN);
  bool currentEndState = digitalRead(END_BUTTON_PIN);
  
  // Check START button with debouncing
  if (currentStartState != lastStartState && millis() - lastDebounceTime > debounceDelay) {
    if (currentStartState == LOW && !timer_running) {  // Button pressed and timer not running
      Serial.println("🟢 START BUTTON PRESSED");
      elapsed_seconds = 0;
      display.showNumberDecEx(0, 0b01000000, true);  // Show 00:00
      timer_running = true;
      start_time = millis();
      publishButtonPress("start");
      Serial.println("Timer started");
      lastDebounceTime = millis();
    }
    lastStartState = currentStartState;
  }
  
  // Check END button with debouncing
  if (currentEndState != lastEndState && millis() - lastDebounceTime > debounceDelay) {
    if (currentEndState == LOW && timer_running) {  // Button pressed and timer running
      Serial.println("🔴 END BUTTON PRESSED");
      timer_running = false;
      publishButtonPress("end");
      Serial.println("Timer stopped");
      lastDebounceTime = millis();
    }
    lastEndState = currentEndState;
  }
  
  update_timer_display();
  
  // Small delay to prevent excessive CPU usage
  delay(50);
}