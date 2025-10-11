#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>

#define BUTTON_I_PIN 7
#define BUTTON_O_PIN 5

#define LED_GREEN 13
#define LED_RED 12

SoftwareSerial mySerial(10, 11);  // Подключение к AS608 (RX=10, TX=11)
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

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

  pinMode(BUTTON_I_PIN, INPUT_PULLUP);
  pinMode(BUTTON_O_PIN, INPUT_PULLUP);
}

void loop() {
  static bool busy = false;
  
  if (Serial.available() && !busy){
    busy = true;

    char cmd = Serial.read();
    if (cmd == '\n' || cmd == '\r' || cmd == ' ') {
      busy = false;
      return;
    }
    
    if (cmd == 'E')
    {
      Serial.println("Начинаю запись нового отпечатка пальца...");
      enrollFingerprint();
    }
    else if (cmd == 'D')
    {
      Serial.println("Начинаю удаление...");
      int id = Serial.parseInt();

      if (finger.loadModel(id) == FINGERPRINT_OK)
      {
        delFingerprint(id);
      }
      else{
        Serial.println("❌ Данного id не существует");
      }
    }
    else if (cmd == 'A'){
      delAllFingerprints();
    }
    else{
      Serial.println("⚠️ Неизвестная команда");
    }

    busy = false;
  }
  

  static bool scanning = false;
  static bool errors = false;

  int state1 = digitalRead(BUTTON_I_PIN);
  int state2 = digitalRead(BUTTON_O_PIN);

  if ((state1 == LOW || state2 == LOW ) && !scanning && !busy){
    scanning = true;
    while (true)
    {
      int image = scan();
      if (image == -1)
      {
        errors = true;
        break;
      }

      int res = checkFingerprint();
      if (res != -1)
      {
        break;
      }
    }
    if (!errors){
      if (state1 == LOW){
        Serial.print("Type: input; id: ");
      } else{
        Serial.print("Type: output; id: ");
      }
      Serial.println(finger.fingerID);
    }

    scanning = false;
    errors = false;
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

void turnGreenLight(){
  digitalWrite(LED_GREEN, HIGH);
  delay(2000);
  digitalWrite(LED_GREEN, LOW);
}
void turnRedLight(){
  digitalWrite(LED_RED, HIGH);
  delay(2000);
  digitalWrite(LED_RED, LOW);
}

// 📌 Функция скана отпечатка
int scan(){
  unsigned long startTime = millis();
  int image;
  Serial.println("Сканирование отпечатка ....");
  while (true){
    image = finger.getImage();

    if (image == FINGERPRINT_OK){
      return image;
    } 
    else if (millis() - startTime >= 10000){
      Serial.println("⌛ Таймаут ожидания пальца");
      turnRedLight();
      return -1;
    }
  }
}

// 📌 Функция проверки отпечатка
int checkFingerprint() {
  if (finger.image2Tz(1) != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка обработки изображения. Попробуйте снова.");
    turnRedLight();
    return -1;
  }

  if (finger.fingerFastSearch() == FINGERPRINT_OK) {
    Serial.println("✅ Отпечаток найден!");
    turnGreenLight();
    return finger.fingerID;
  } 
  else {
    Serial.println("❌ Отпечаток не найден. Попробуйте снова.");
    turnRedLight();
    return -1;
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

  int image = scan();
  if (image == -1) return;

  if (finger.image2Tz(1) != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка обработки первого скана!");
    turnRedLight();
    return;
  }

  Serial.println("Уберите палец...");
  turnGreenLight();

  // --- Второй скан ---
  Serial.println("Снова приложите тот же палец...");
  image = scan();
  if (image == -1) return;

  if (finger.image2Tz(2) != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка обработки второго скана!");
    turnRedLight();
    return;
  }

  if (finger.createModel() != FINGERPRINT_OK) {
    Serial.println("⚠️ Ошибка создания модели!");
    turnRedLight();
    return;
  }

  if (finger.storeModel(id) == FINGERPRINT_OK) {
    Serial.print("✅ Отпечаток сохранён! ID: ");
    Serial.println(id);
    turnGreenLight();
    return;
  } else {
    Serial.println("❌ Ошибка сохранения!");
    turnRedLight();
    return;
  }
}

//📌 Функция удаления отпечатка
void delFingerprint(int id){ 
  if (finger.deleteModel(id) == FINGERPRINT_OK){
    Serial.print("✅ Удален отпечаток с ID: ");
    Serial.println(id);
  } else{
    Serial.println("❌ Ошибка удаления отпечатка.");
  }
}


//📌 Функция удаления всех отпечатков
void delAllFingerprints() {
  if (finger.emptyDatabase() == FINGERPRINT_OK) {
    Serial.println("✅ База отпечатков очищена");
  } else {
    Serial.println("❌ ошибка удаления");
  }
}