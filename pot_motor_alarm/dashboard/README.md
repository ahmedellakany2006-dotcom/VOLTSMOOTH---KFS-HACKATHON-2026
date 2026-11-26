# Guardio Web Dashboard

Welcome to the Guardio Web Dashboard! This is a modern, high-performance web application designed to monitor your ESP32-based "Smart Voltage & Motor Protection System" in real-time.

## Features
- **Real-Time Telemetry:** Connects directly to the ESP32 via USB using the Web Serial API (at 115200 baud).
- **Cyber-Industrial UI:** A sleek Light & Dark mode dashboard with animated components.
- **Bilingual:** Full English and Arabic support.
- **Live Graphing:** Smooth 60fps charting of potentiometer voltage using Recharts.
- **Diagnostic Reports:** Instantly export and print PDF reports.
- **Telegram Notifications:** Automatically ping your phone with session summaries when you disconnect.

---

## 🚀 How to Run the Dashboard

Follow these steps to get your dashboard running:

### Step 1: Prepare the ESP32
1. Connect your ESP32 to your computer via USB.
2. Ensure you have flashed the `esp32_guardio.ino` sketch.
3. **CRITICAL:** Close the Arduino IDE Serial Monitor! If the Serial Monitor is open, the web browser will not be able to connect to the COM port.

### Step 2: Configure Telegram Notifications
If you want the dashboard to text you when you disconnect:
1. Open the `.env` file located in this `dashboard` folder.
2. Add your Telegram Bot credentials:
   ```env
   VITE_TELEGRAM_BOT_TOKEN=your_bot_token_here
   VITE_TELEGRAM_CHAT_ID=your_chat_id_here
   ```
   *(See the Telegram Bot setup steps in your chat history if you don't have these yet).*

### Step 3: Start the Web Server
1. Open your terminal (PowerShell or Command Prompt).
2. Navigate to the dashboard directory:
   ```bash
   cd "C:\Users\ENG. Ahmed Ellakany\OneDrive\Desktop\PROJECTS\VOLTSMOOTH\pot_motor_alarm\dashboard"
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### Step 4: Open the Dashboard
1. The terminal will give you a local URL (usually `http://localhost:5173/`).
2. Open this link in **Google Chrome** or **Microsoft Edge** (Safari and Firefox do not support the Web Serial API).
3. Click the blue **"Connect ESP32"** button on the website.
4. A small browser popup will appear. Select your ESP32's COM port (e.g., `COM3`) and click Connect.

That's it! You should now see your real-time voltage streaming across the screen. 

---

## 🛠️ Troubleshooting

- **"Failed to open Serial Port"**: Ensure your Arduino IDE Serial Monitor is closed. Only one application can read the port at a time.
- **"Web Serial API not supported"**: You are likely using Firefox or Safari. Please switch to Chrome or Edge.
- **Graph isn't updating**: Make sure your ESP32 is printing exactly `POT Value: X -> Status: [...]`. The dashboard parses this exact sentence.
- **Telegram message didn't send**: Ensure you have sent at least one message (like "Hello") to your Bot on Telegram first, otherwise, it is not allowed to message you. Also double-check your keys in the `.env` file and restart the server.
