/*
  Proyecto: BioTrack - Control de Asistencia Biométrico
  Hardware: ESP32 + Sensor de Huella R307 (Óptico)
  
  Librerías Necesarias (Instalar vía Gestor de Librerías de Arduino IDE):
  1. Adafruit Fingerprint Sensor Library (por Adafruit)
  2. Firebase ESP32 Client (por Mobizt) o FirebaseClient
  
  Conexiones R307 a ESP32:
  R307 VCC  -> 3.3V (o 5V dependiendo de la versión exacta de tu R307)
  R307 GND  -> GND
  R307 TX   -> RX2 (GPIO 16 en ESP32)
  R307 RX   -> TX2 (GPIO 17 en ESP32)
*/

#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <Adafruit_Fingerprint.h>

// Proporciona los datos del token
#include "addons/TokenHelper.h"

// ---------------- CONFIGURACIÓN WIFI ----------------
#define WIFI_SSID "TU_NOMBRE_DE_RED_WIFI"
#define WIFI_PASSWORD "TU_CONTRASEÑA_WIFI"

// ---------------- CONFIGURACIÓN FIREBASE ----------------
// Para obtener estas credenciales, ve a Configuración del Proyecto en Firebase
#define API_KEY "AIzaSyAxE2mqwcQ7eEE87P-q4pnzW8p4DoSepBs"
#define PROJECT_ID "biotrack-web" 
#define USER_EMAIL "sensor@biotrack.com" // IMPORTANTE: Debes crear este usuario en Firebase Authentication
#define USER_PASSWORD "sensor123"

// ---------------- CONFIGURACIÓN SENSOR ----------------
#define RX_PIN 16
#define TX_PIN 17

HardwareSerial mySerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

// Objetos Firebase
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  // 1. Iniciar WiFi
  Serial.print("Conectando a WiFi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println("\nWiFi conectado.");
  
  // 2. Iniciar Firebase
  Serial.println("Conectando a Firebase...");
  config.api_key = API_KEY;
  
  // Si usas modo de prueba en Firestore puedes comentar las siguientes dos líneas,
  // de lo contrario, crea un usuario en Firebase Auth y pon aquí sus datos:
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;
  
  config.token_status_callback = tokenStatusCallback;
  
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  // 3. Iniciar Sensor de Huella
  mySerial.begin(57600, SERIAL_8N1, RX_PIN, TX_PIN);
  finger.begin(57600);
  
  if (finger.verifyPassword()) {
    Serial.println("Sensor de huella encontrado!");
  } else {
    Serial.println("No se encontró el sensor de huella. Verifica las conexiones.");
    while (1) { delay(1); }
  }
  
  finger.getTemplateCount();
  Serial.print("El sensor contiene "); Serial.print(finger.templateCount); Serial.println(" huellas guardadas.");
  Serial.println("Esperando una huella válida...");
}

void loop() {
  getFingerprintIDez();
  delay(50); // Pequeño delay
}

// Función para obtener y validar la huella
int getFingerprintIDez() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK)  return -1;

  p = finger.image2Tz();
  if (p != FINGERPRINT_OK)  return -1;

  p = finger.fingerFastSearch();
  if (p != FINGERPRINT_OK) {
    Serial.println("Huella no encontrada");
    // Opcional: Feedback visual o sonoro (Buzzer/LED)
    return -1;
  }
  
  // ¡Huella encontrada!
  Serial.print("Encontrado ID #"); Serial.print(finger.fingerID); 
  Serial.print(" con confianza de "); Serial.println(finger.confidence);
  
  // Enviar a Firebase
  registrarAsistencia(finger.fingerID);
  
  // Esperar a que quite el dedo para no registrar múltiples veces
  while(finger.getImage() == FINGERPRINT_OK) { delay(100); }
  
  return finger.fingerID;
}

void registrarAsistencia(int idHuella) {
  if (Firebase.ready()) {
    // Vamos a crear un documento en Firestore en la colección "logs"
    String documentPath = "logs/"; 
    
    FirebaseJson content;
    // Firestore requiere una estructura específica para los datos
    content.set("fields/fingerprintId/integerValue", idHuella);
    // Usamos el timestamp de Firestore (REQUEST_TIME)
    content.set("fields/timestamp/timestampValue", "REQUEST_TIME"); 

    Serial.print("Enviando evento a Firestore... ");
    
    // createDocument (FirebaseData, ProjectID, database (default es (default)), collection, document (vacío para auto-ID), json payload)
    if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", documentPath.c_str(), content.raw())) {
      Serial.println("ÉXITO!");
      Serial.println(fbdo.payload());
    } else {
      Serial.print("ERROR: ");
      Serial.println(fbdo.errorReason());
    }
  }
}
