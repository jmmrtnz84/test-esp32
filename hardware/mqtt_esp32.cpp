#include <WiFi.h>
#include <PubSubClient.h>

// WiFi credentials - UPDATE THESE
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// MQTT Broker settings - UPDATE THE IP TO YOUR SYSTEM'S IP
const char* mqtt_server = "192.168.1.3";  // Replace with your system's current IP
const int mqtt_port = 1883;

// Table configuration - CHANGE FOR EACH ESP32
const int TABLE_ID = 1;  // Change this for each table (1, 2, 3, 4, 5, 6)
const char* mqtt_client_id = "ESP32_Table_1";  // Make unique for each table

// Button pins - ADJUST BASED ON YOUR WIRING
const int START_BUTTON_PIN = 2;
const int END_BUTTON_PIN = 4;

// MQTT topic (matches what your mqtt_service.py expects)
String mqtt_topic = "billiards/table/" + String(TABLE_ID) + "/button";

WiFiClient espClient;
PubSubClient client(espClient);

// Button state tracking for debouncing
bool lastStartState = HIGH;
bool lastEndState = HIGH;
unsigned long lastDebounceTime = 0;
unsigned long debounceDelay = 200;  // 200ms debounce

void setup() {
  Serial.begin(115200);
  
  // Setup button pins with internal pull-up resistors
  pinMode(START_BUTTON_PIN, INPUT_PULLUP);
  pinMode(END_BUTTON_PIN, INPUT_PULLUP);
  
  // Connect to WiFi
  setup_wifi();
  
  // Setup MQTT
  client.setServer(mqtt_server, mqtt_port);
  
  Serial.println("=================================");
  Serial.println("ESP32 Billiards Button Controller Ready");
  Serial.println("Table ID: " + String(TABLE_ID));
  Serial.println("MQTT Server: " + String(mqtt_server) + ":" + String(mqtt_port));
  Serial.println("MQTT Topic: " + mqtt_topic);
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
    if (currentStartState == LOW) {  // Button pressed (pin pulled to GND)
      Serial.println("🟢 START BUTTON PRESSED");
      publishButtonPress("start");
      lastDebounceTime = millis();
    }
    lastStartState = currentStartState;
  }
  
  // Check END button with debouncing
  if (currentEndState != lastEndState && millis() - lastDebounceTime > debounceDelay) {
    if (currentEndState == LOW) {  // Button pressed (pin pulled to GND)
      Serial.println("🔴 END BUTTON PRESSED");
      publishButtonPress("end");
      lastDebounceTime = millis();
    }
    lastEndState = currentEndState;
  }
  
  // Small delay to prevent excessive CPU usage
  delay(50);
}