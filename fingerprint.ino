#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>

#define LED_GREEN 13
#define LED_RED 12

SoftwareSerial mySerial(10, 11);  // Подключение к AS608 (RX=10, TX=11)
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

char cmd;

void setup() {
  Serial.begin(9600);
  while (!Serial)
    ;
  mySerial.begin(57600);
  finger.begin(57600);

  Serial.println("🔹 Проверка связи с AS608...");

  if (finger.verifyPassword()) {
    Serial.println("✅ Сканер отвечает! Пароль правильный");
  } else {
    Serial.println("❌ Ошибка: сканер не отвечает! Пароль неправильный");
    while (true)
      ;
  }

  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_RED, OUTPUT);
}

void loop() {
  Serial.println("Приложите палец...");
  while (finger.getImage() != FINGERPRINT_OK){
    if (Serial.available()) {
      cmd = Serial.read();
      if (cmd == '3'){
        delFingerprint();
      }
    }
  }
  Serial.println("Палец считан, запуск функции...");
  delay(500);
  if (Serial.available()) {
    cmd = Serial.read(); // Читает только один символ
    if (cmd == '1') {
      enrollFingerprint();
    } else if (cmd == '2'){
      checkFingerprint();
    }
  }
}

// 📌 Функция поиска первого свободного ID
int findEmptyID() {
  for (int id = 0; id < 162; id++) {  // Максимум 162 отпечатка
    if (finger.loadModel(id) != FINGERPRINT_OK) {
      return id;  // Возвращаем первый свободный ID
    }
  }
  return -1;  // Если нет доступных ID
}

// 📌 Функция проверки отпечатка
void checkFingerprint() {
  if (finger.image2Tz(1) != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка обработки изображения. Попробуйте снова.");
    digitalWrite(LED_RED, HIGH);
    delay(2000);
    digitalWrite(LED_RED, LOW);
  }

  if (finger.fingerFastSearch() == FINGERPRINT_OK) {
    Serial.print("Отпечаток найден! ID: ");
    Serial.println(finger.fingerID);
    digitalWrite(LED_GREEN, HIGH);  // Включаем светодиод
    delay(3000);
    digitalWrite(LED_GREEN, LOW);   // Выключаем светодиод
    return;
  } else {
    Serial.println("❌ Отпечаток не найден. Попробуйте снова.");
    digitalWrite(LED_RED, HIGH);
    delay(2000);
    digitalWrite(LED_RED, LOW);
  }
}

// 📌 Функция записи нового отпечатка
void enrollFingerprint() {
  const int id = findEmptyID();  // Ищем первый свободный ID

  if (id == -1) {
    Serial.println("❌ Ошибка: Нет доступных мест для записи отпечатков!");
    return;
  }

  Serial.print("\nЗапись отпечатка с ID: ");
  Serial.println(id);

  if (finger.image2Tz(1) != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка обработки!");
    digitalWrite(LED_RED, HIGH);
    delay(2000);
    digitalWrite(LED_RED, LOW);
    return;
  }

  Serial.println("Уберите палец и подождите...");
  delay(2000);

  Serial.println("Снова приложите тот же палец...");
  while (finger.getImage() != FINGERPRINT_OK)
    ;

  if (finger.image2Tz(2) != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка обработки (2)!");
    digitalWrite(LED_RED, HIGH);
    delay(2000);
    digitalWrite(LED_RED, LOW);
    return;
  }

  if (finger.createModel() != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка создания модели!");
    digitalWrite(LED_RED, HIGH);
    delay(2000);
    digitalWrite(LED_RED, LOW);
    return;
  }

  if (finger.storeModel(id) == FINGERPRINT_OK) {
    Serial.print("Отпечаток сохранён! ID: ");
    Serial.println(id);
    digitalWrite(LED_GREEN, HIGH);  // Включаем светодиод
    delay(3000);
    digitalWrite(LED_GREEN, LOW);   // Выключаем светодиод
    return;
  } else {
    Serial.println("❌ Ошибка сохранения!");
    return;
  }
  cmd = '2';
}

void delFingerprint(){
  Serial.println("Жду айди пальца: ");
  if (Serial.available()){
    String input = Serial.readStringUntil("\n");
    input.trim();

    int id = input.toInt();
    if (id){
      if (finger.deleteModel(id) == FINGERPRINT_OK){
        Serial.print("Удален отпечаток с ID: ");
        Serial.println(id);
      } else{
        Serial.println("❌ Ошибка удаления отпечатка.");
      }
    } else{
      Serial.println('Некорректный ID');
    }
  }
} 

