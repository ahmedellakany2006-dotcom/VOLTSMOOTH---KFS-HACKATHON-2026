#define POT_PIN        15  
#define RELAY_PIN      26
#define BUZZER_PIN     32   
#define RED_LED_PIN    27  
#define GREEN_LED_PIN  14   

#define RELAY_ON       LOW  
#define RELAY_OFF      HIGH 

const int ALARM_THRESHOLD = 2000;
const int SAFE_THRESHOLD  = 1900;

unsigned long previousMillis = 0;
bool alarmState = false;
bool isAlarmActive = false;

void setup() {
  Serial.begin(115200);

  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RED_LED_PIN, OUTPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT_OPEN_DRAIN);
  pinMode(POT_PIN, INPUT);

  digitalWrite(RELAY_PIN, RELAY_ON);
  digitalWrite(GREEN_LED_PIN, HIGH);
  digitalWrite(RED_LED_PIN, LOW);

  Serial.println("VoltSmooth Control Test Ready (With Hysteresis)!");
}

void loop() {
  int potValue = analogRead(POT_PIN);
  
  if (potValue > ALARM_THRESHOLD) {
    isAlarmActive = true;
  } else if (potValue < SAFE_THRESHOLD) {
    isAlarmActive = false;
  }

  if (isAlarmActive) {
    digitalWrite(RELAY_PIN, RELAY_OFF);
    digitalWrite(GREEN_LED_PIN, LOW);

    unsigned long currentMillis = millis();
    if (currentMillis - previousMillis >= 200) {
      previousMillis = currentMillis;
      alarmState = !alarmState; 
      
      digitalWrite(RED_LED_PIN, alarmState);
      
      if (alarmState) {
        tone(BUZZER_PIN, 1000); 
      } else {
        noTone(BUZZER_PIN);
      }
    }
  } else {
    digitalWrite(RELAY_PIN, RELAY_ON);
    
    digitalWrite(RED_LED_PIN, LOW);
    noTone(BUZZER_PIN);
    digitalWrite(GREEN_LED_PIN, HIGH);
  }

  Serial.print("POT: ");
  Serial.println(potValue);

  delay(50); 
}