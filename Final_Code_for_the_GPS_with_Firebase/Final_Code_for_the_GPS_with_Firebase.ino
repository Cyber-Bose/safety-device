#include <TinyGPS++.h> // https://github.com/mikalhart/TinyGPSPlus/tree/master
#include <WiFi.h>
#include <Firebase_ESP_Client.h> // https://github.com/mobizt/Firebase-ESP-Client

// -------- Wi-Fi Credentials --------
#define WIFI_SSID "vivo 1901"          // <-- Replace with your Wi-Fi name
#define WIFI_PASSWORD "SB200500"  // <-- Replace with your Wi-Fi password

// -------- Firebase Configuration --------
#define API_KEY "AIzaSyA-ivHZoKBDdvFdTNkJQRiVDAEFP3_iUck"
#define DATABASE_URL "https://safety-wearable-device-default-rtdb.firebaseio.com"

// Firebase objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// GPS setup
#define GPS_TX_PIN 27
#define GPS_RX_PIN 26

TinyGPSPlus gps;
float lat = 0;
float lng = 0;

// Hardware setup
#define RED_LED_PIN    21
#define GREEN_LED_PIN  22
#define BUZZER_PIN     19
#define BUTTON_PIN     18

// Function Prototypes
void connectToWiFi();
void sendToFirebase(float latitude, float longitude);

void setup() {
  Serial.begin(115200);
  Serial.println("Initializing...");

  // GPS Serial port
  Serial1.begin(9600, SERIAL_8N1, GPS_TX_PIN, GPS_RX_PIN);

  // Pin modes
  pinMode(RED_LED_PIN, OUTPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  // Default state
  digitalWrite(GREEN_LED_PIN, HIGH);
  digitalWrite(RED_LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  // Connect to Wi-Fi
  connectToWiFi();

  // Configure Firebase
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  // Sign up anonymously
  if (Firebase.signUp(&config, &auth, "", "")) {
    Serial.println("Firebase signup successful");
  } else {
    Serial.printf("Firebase signup failed: %s\n", config.signer.signupError.message.c_str());
  }

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  Serial.println("System Initialized.");
}

void loop() {
  handle_button();
  get_gps_data();
  delay(5000); // Wait for 5 seconds before getting new data
}

// Function to get GPS data
void get_gps_data() {
  Serial.println("Getting GPS data: ");
  while (Serial1.available() > 0) {
    gps.encode(Serial1.read());
  }

  if (gps.location.isValid()) {
    lat = gps.location.lat();
    lng = gps.location.lng();

    Serial.print("Latitude = ");
    Serial.println(lat, 6);
    Serial.print("Longitude = ");
    Serial.println(lng, 6);

    // Send data to Firebase
    sendToFirebase(lat, lng);
  } else {
    Serial.println(F("Invalid GPS data"));
  }
  Serial.println();
}

// Function to send GPS data to Firebase
void sendToFirebase(float latitude, float longitude) {
  Serial.println("Sending data to Firebase...");
  String path = "/device1/location";  // Change path as needed

  if (Firebase.RTDB.setFloat(&fbdo, path + "/latitude", latitude) &&
      Firebase.RTDB.setFloat(&fbdo, path + "/longitude", longitude)) {
    Serial.println("GPS data sent to Firebase successfully!");
  } else {
    Serial.print("Firebase send failed: ");
    Serial.println(fbdo.errorReason());
  }
}

// Function to handle button press
void handle_button() {
  if (digitalRead(BUTTON_PIN) == LOW) {
    Serial.println("Button Pressed!");
    Serial.println("Green LED OFF");
    Serial.println("Red LED ON");
    Serial.println("Buzzer ON");

    digitalWrite(GREEN_LED_PIN, LOW);
    digitalWrite(RED_LED_PIN, HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
    delay(5000);

    Serial.println("5 seconds elapsed...");
    Serial.println("Red LED OFF");
    Serial.println("Buzzer OFF");
    Serial.println("Green LED ON");

    digitalWrite(RED_LED_PIN, LOW);
    digitalWrite(BUZZER_PIN, LOW);
    digitalWrite(GREEN_LED_PIN, HIGH);
  } else {
    Serial.println("Button not pressed. Green LED remains ON.");
  }
}

// Function to connect to Wi-Fi
void connectToWiFi() {
  Serial.print("Connecting to Wi-Fi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWi-Fi connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}
