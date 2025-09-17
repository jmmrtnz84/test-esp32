#include <TM1637Display.h>
#include <WiFi.h>
#include <PubSubClient.h>

// WiFi credentials - UPDATE THESE
const char* ssid = "Internet 2";
const char* password = "p@$$w0rD";

// MQTT Broker settings - UPDATE THE IP TO YOUR SYSTEM'S IP
const char* mqtt_server = "192.168.1.92";  // Raspberry Pi IP
const int mqtt_port = 1883;

// Table configuration - CHANGE FOR EACH ESP32
const int TABLE_ID = 1;  // Change this for each table (1, 2, 3, 4, 5, 6)
const char* mqtt_client_id = "ESP32_Table_1";  // Make unique for each table

// MQTT topic (matches what your mqtt_service.py expects)
String mqtt_topic = "billiards/table/" + String(TABLE_ID) + "/button";
String status_topic = "billiards/table/" + String(TABLE_ID) + "/status";

WiFiClient espClient;
PubSubClient client(espClient);

// Button pins
const int START_BUTTON_PIN = 14;
const int END_BUTTON_PIN = 32;

// TM1637 Display Pins
const int CLK_PIN = 18;
const int DIO_PIN = 19;
TM1637Display display(CLK_PIN, DIO_PIN);

// Motor Pins
const int input1 = 26;
const int input2 = 27;
const int enableA = 25;

int motorSpeed = 200;

// Timer variables
bool counting = false;
unsigned long counter = 0;
unsigned long lastUpdate = 0;
unsigned long startMillis = 0;

// Session state tracking
enum SessionState {
  VACANT,      // No session, can start new one
  ACTIVE,      // Session running
  DONE  // Session done, waiting for payment
};

SessionState sessionState = VACANT;
unsigned long finalTime = 0;  // Store the final time when session ends

// Button state tracking
bool startButtonPressed = false;
bool endButtonPressed = false;
unsigned long pressTime = 0;

void setup() {
  Serial.begin(115200);
  pinMode(START_BUTTON_PIN, INPUT_PULLUP);
  pinMode(END_BUTTON_PIN, INPUT_PULLUP);
  display.setBrightness(7);
  display.showNumberDecEx(0, 0b01000000, true);  // show 00:00 with colon
  pinMode(input1, OUTPUT);
  pinMode(input2, OUTPUT);
  pinMode(enableA, OUTPUT);
  stopMotor();  // ensure motor is off at startup
  
  // Connect to WiFi
  setup_wifi();
  
  // Setup MQTT
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(on_message);  // Set callback for incoming messages
  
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
      // Subscribe to status updates from backend
      client.subscribe(status_topic.c_str());
      Serial.println("Subscribed to: " + status_topic);
    } else {
      Serial.print(" failed, rc=");
      Serial.print(client.state());
      Serial.println(" retrying in 5 seconds...");
      delay(5000);
    }
  }
}

// Callback for incoming MQTT messages
void on_message(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  
  Serial.println("📥 RECEIVED: " + message + " on " + String(topic));
  
  // Handle status updates from backend
  if (String(topic) == status_topic) {
    if (message == "payment_completed") {
      // Payment is done, reset to vacant state
      Serial.println("PAYMENT COMPLETED - Resetting table state");
      Serial.println("Previous state: " + String(sessionState));
      
      sessionState = VACANT;
      finalTime = 0;
      counter = 0;
      counting = false;  // Make sure counting is stopped
      display.showNumberDecEx(0, 0b01000000, true);  // Reset display to 00:00
      
      Serial.println("New state: VACANT, ready for new session");
    }
  }
}

void publishButtonPress(String action) {
  if (client.connected()) {
    String message = "{\"action\":\"" + action + "\",\"table_id\":" + String(TABLE_ID) + "}";
    if (client.publish(mqtt_topic.c_str(), message.c_str())) {
      Serial.println("📤 SENT: " + message + " to " + mqtt_topic);
    } else {
      Serial.println("❌ Failed to publish message!");
    }
  } else {
    Serial.println("❌ MQTT not connected, cannot send message");
  }
}

void display_time(unsigned long seconds) {
  if (seconds < 3600) {
    // MM:SS mode
    int minutes = seconds / 60;
    int secs = seconds % 60;
    int display_value = minutes * 100 + secs;
    display.showNumberDecEx(display_value, 0b01000000, true); // colon ON
  } else {
    // HH:MM mode
    int hours = seconds / 3600;
    int minutes = (seconds % 3600) / 60;
    
    if (hours >= 24) { // cap at 23:59
      hours = 23;
      minutes = 59;
    }
    int display_value = hours * 100 + minutes;
    display.showNumberDecEx(display_value, 0b01000000, true); // colon ON
  }
}

void openPanel() {
  digitalWrite(input1, HIGH);
  digitalWrite(input2, LOW);
  analogWrite(enableA, motorSpeed);
}

void closePanel() {
  digitalWrite(input1, LOW);
  digitalWrite(input2, HIGH);
  analogWrite(enableA, motorSpeed);
}

void stopMotor() {
  digitalWrite(input1, LOW);
  digitalWrite(input2, LOW);
  analogWrite(enableA, 0);
  Serial.println("⏹ Motor Stopped");
}

void loop() {
  // Ensure MQTT connection
  if (!client.connected()) {
    reconnect_mqtt();
  }
  client.loop();

  // Start Button logic (Long Press) - Only allow if table is vacant
  if (digitalRead(START_BUTTON_PIN) == LOW) {
    if (!startButtonPressed) {
      pressTime = millis();
      startButtonPressed = true;
    } 
    else if (millis() - pressTime >= 1000 && sessionState == VACANT) {
      // Start new session
      counting = true;
      sessionState = ACTIVE;
      startMillis = millis(); // CRITICAL: Reset the start time for new session
      counter = 0;            // CRITICAL: Reset the counter
      display_time(counter);
      publishButtonPress("start");
      openPanel();
      delay(1100);
      stopMotor();
      Serial.println("✅ NEW SESSION STARTED - Timer initialized");
      Serial.println("Start time: " + String(startMillis));
      
      // Reset button state to prevent multiple triggers
      startButtonPressed = false;
    }
    else if (millis() - pressTime >= 1000 && sessionState == DONE) {
      // Provide feedback when trying to start while waiting for payment
      Serial.println("❌ Cannot start - waiting for payment completion");
    }
  } else {
    startButtonPressed = false;
  }

  // End Button Logic (Long Press) - Only allow if session is active
  if (sessionState == ACTIVE && counting && digitalRead(END_BUTTON_PIN) == LOW) {
    if (!endButtonPressed) {
      pressTime = millis();
      endButtonPressed = true;
    } 
    else if (millis() - pressTime >= 2000) {
      counting = false;
      sessionState = DONE;
      finalTime = counter;  // Store final time
      publishButtonPress("end");
      closePanel();
      delay(1050);
      stopMotor();
      Serial.println("Session ended - Final time: " + String(finalTime) + " seconds");
      endButtonPressed = false; // Reset button state
    }
  } else {
    endButtonPressed = false;
  }

  // Timer logic based on millis()
  if (counting && sessionState == ACTIVE) {
    unsigned long currentMillis = millis();
    unsigned long elapsed = (currentMillis - startMillis) / 1000; // elapsed seconds
    
    // Only update display and counter when a full second has passed
    if (elapsed != counter) {
      counter = elapsed;
      display_time(counter);
      
      // Debug output every 10 seconds to avoid spam
      if (counter % 10 == 0 || counter < 5) {
        Serial.println("Timer running: " + String(counter) + " seconds");
      }
    }
  }

  // If session is done, keep displaying the final time
  if (sessionState == DONE && !counting) {
    display_time(finalTime);
  }

  delay(10);  // small delay to prevent 100% CPU usage
}