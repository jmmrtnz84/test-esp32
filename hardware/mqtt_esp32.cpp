#include <TM1637Display.h>
#include <WiFi.h>
#include <PubSubClient.h>

// WiFi credentials
const char* ssid = "SARGO";
const char* password = "Sargo_csp2_connect";

// MQTT Broker settings
const char* mqtt_server = "192.168.2.34";  // Raspberry Pi IP
const int mqtt_port = 1883;

// Table configuration
const int TABLE_ID = 1;
const char* mqtt_client_id = "ESP32_Table_1";  // Unique ID for ESP32

// MQTT topic
String mqtt_topic = "billiards/table/" + String(TABLE_ID) + "/button";
String status_topic = "billiards/table/" + String(TABLE_ID) + "/status";
String control_topic = "billiards/table/" + String(TABLE_ID) + "/button-control";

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

// Buzzer Pins
const int relayPin = 5;

int motorSpeed = 200;

// Timer variables
bool counting = false;
unsigned long counter = 0;
unsigned long lastUpdate = 0;
unsigned long startMillis = 0;

// Session state tracking
enum SessionState {
  VACANT,
  ACTIVE,
  DONE
};

SessionState sessionState = VACANT;
unsigned long finalTime = 0;  // Store the final time when session ends

// Button state tracking
bool startButtonPressed = false;
bool endButtonPressed = false;
unsigned long pressTime = 0;

// Button control
bool buttonEnabled = true;

// Price Logic
int totalPrice = 150;
unsigned long priceDisplayStart = 0;   // when price display started
bool showingPrice = false;
unsigned long lastExtraPriceTime = 0;  // to track 10-min increments after 1 hour

void setup() {
  Serial.begin(115200);
  pinMode(START_BUTTON_PIN, INPUT_PULLUP);
  pinMode(END_BUTTON_PIN, INPUT_PULLUP);
  display.setBrightness(7);
  display.showNumberDecEx(0, 0b01000000, true);
  pinMode(input1, OUTPUT);
  pinMode(input2, OUTPUT);
  pinMode(enableA, OUTPUT);
  pinMode(relayPin, OUTPUT);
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
  Serial.println("WiFi connected successfully!");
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
      
      // Subscribe to button control topic
      client.subscribe(control_topic.c_str());
      Serial.println("Subscribed to: " + control_topic);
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
  
  Serial.println("RECEIVED: " + message + " on " + String(topic));

  if (String(topic) == control_topic) {
    if (message == "enable") {
      buttonEnabled = true;
      Serial.println("BUTTON ENABLED - Players can start/end sessions");
    }
    else if (message == "disable") {
      buttonEnabled = false;
      Serial.println("BUTTON DISABLED - Players cannot start/end sessions");
    }
  }
  
  // Handle status updates from backend
  else if (String(topic) == status_topic) {
    if (message == "start_timer") {
      Serial.println("Starting timer");
      
      if (sessionState == VACANT) {
        counting = true;
        sessionState = ACTIVE;
        startMillis = millis();
        counter = 0;
        display_time(counter);
        
        // Open panel
        openPanel();
        delay(2500);
        stopMotor();
        lastExtraPriceTime = 0;
        
        Serial.println("Timer started");
        Serial.println("Start time: " + String(startMillis));
      } else {
        Serial.println("Cannot start - table not vacant");
      }
    }
    else if (message == "end_timer") {
      Serial.println("Stopping timer");
      
      if (sessionState == ACTIVE && counting) {
        counting = false;
        sessionState = DONE;
        finalTime = counter;  // Store final time
        
        // Close panel and trigger buzzer
        closePanel();
        delay(2500);
        stopMotor();
        totalPrice = 150;
        lastExtraPriceTime = 0; 
        
        Serial.println("Timer stopped - Final time: " + String(finalTime) + " seconds");
      } else {
        Serial.println("Timer already stopped or not active");
      }
    }
    else if (message == "payment_completed") {
      // Payment is done, reset to vacant state
      Serial.println("PAYMENT COMPLETED - Resetting table state");
      
      if (sessionState == DONE) {  // Only reset if session was done
        sessionState = VACANT;
        finalTime = 0;
        counter = 0;
        counting = false;
        display.showNumberDecEx(0, 0b01000000, true);  // Reset display to 00:00
        
        Serial.println("State: VACANT, ready for new session");
      } else {
        Serial.println("WARNING: Received payment_completed but session not in DONE state");
      }
    }
  }
}

void publishButtonPress(String action) {
  if (client.connected()) {
    String message = "{\"action\":\"" + action + "\",\"table_id\":" + String(TABLE_ID) + "}";
    if (client.publish(mqtt_topic.c_str(), message.c_str())) {
      Serial.println("SENT: " + message + " to " + mqtt_topic);
    } else {
      Serial.println("Failed to publish message!");
    }
  } else {
    Serial.println("MQTT not connected, cannot send message");
  }
}

void display_time(unsigned long seconds) {
  if (seconds < 3600) {
    // MM:SS mode
    int minutes = seconds / 60;
    int secs = seconds % 60;
    int display_value = minutes * 100 + secs;
    display.showNumberDecEx(display_value, 0b01000000, true);
  } else {
    // HH:MM mode
    int hours = seconds / 3600;
    int minutes = (seconds % 3600) / 60;
    
    if (hours >= 24) { // cap at 23:59
      hours = 23;
      minutes = 59;
    }
    int display_value = hours * 100 + minutes;
    display.showNumberDecEx(display_value, 0b01000000, true);
  }
}

void openPanel() {
  digitalWrite(input1, HIGH);
  digitalWrite(input2, LOW);
  digitalWrite(relayPin, HIGH);
  analogWrite(enableA, motorSpeed);
}

void closePanel() {
  digitalWrite(input1, LOW);
  digitalWrite(input2, HIGH);
  digitalWrite(relayPin, HIGH);
  analogWrite(enableA, motorSpeed);
}

void stopMotor() {
  digitalWrite(input1, LOW);
  digitalWrite(input2, LOW);
  digitalWrite(relayPin, LOW);
  analogWrite(enableA, 0);
}

void loop() {
  // Ensure MQTT connection
  if (!client.connected()) {
    reconnect_mqtt();
  }
  client.loop();

  unsigned long currentMillis = millis();

  // Start Button logic (Long Press) - Only allow if button is enabled AND table is vacant
  if (digitalRead(START_BUTTON_PIN) == LOW && buttonEnabled) {
    if (!startButtonPressed) {
      pressTime = millis();
      startButtonPressed = true;
    } 
    else if (millis() - pressTime >= 500 && sessionState == VACANT) {
      counting = true;
      sessionState = ACTIVE;
      startMillis = millis();
      counter = 0;
      display_time(counter);
      publishButtonPress("start");
      openPanel();
      delay(2500);
      stopMotor();
      lastExtraPriceTime = 0;
      Serial.println("NEW SESSION STARTED - Timer initialized");
      Serial.println("Start time: " + String(startMillis));
      startButtonPressed = false;
    }

    else if (millis() - pressTime >= 500 && counting && sessionState == ACTIVE && !showingPrice) {
      priceDisplayStart = currentMillis;
      showingPrice = true;
      Serial.println("Showing price: " + String(totalPrice) + " pesos");
      startButtonPressed = false;    // Prevent repeat triggers
    }

    else if (millis() - pressTime >= 500 && sessionState == DONE) {
      Serial.println("Cannot start - waiting for payment completion");
    }

  } else {
    startButtonPressed = false;
  }

  // End Button Logic (Long Press) - Only allow if session is active
  if (sessionState == ACTIVE && counting && digitalRead(END_BUTTON_PIN) == LOW && buttonEnabled) { 
    if (!endButtonPressed) {
      pressTime = millis();
      endButtonPressed = true;
    } 
    else if (millis() - pressTime >= 1000) {
      counting = false;
      sessionState = DONE;
      finalTime = counter;  // Store final time
      publishButtonPress("end");
      closePanel();
      delay(2500);
      stopMotor();
      Serial.println("Session ended - Final time: " + String(finalTime) + " seconds");
      endButtonPressed = false;
      totalPrice = 150;
      lastExtraPriceTime = 0;
    }
  } else {
    endButtonPressed = false;
  }

  // Timer logic based on millis()
  if (counting && sessionState == ACTIVE && !showingPrice) {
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

  // ------------------- Extra Price Logic -------------------
  if (counter > 3600) {  // After 1 hour
    if ((counter - 3600) >= lastExtraPriceTime + 600) {  // every 10 minutes
      totalPrice += 25;
      lastExtraPriceTime += 600; // track increments
      Serial.println("Extra 25 pesos added. Total: " + String(totalPrice));
    }
  }

  // ------------------- Price Display -------------------
  if (showingPrice) {
    display.showNumberDecEx(totalPrice, 0, false);  // Show price without colon or leading zeros
    if (currentMillis - priceDisplayStart >= 2500) { // show for 5 seconds
      showingPrice = false;
      display_time(counter);  // revert to timer display
      Serial.println("Price display ended, returning to timer");
    }
  }

  delay(10);  // small delay to prevent 100% CPU usage
}