import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark';
type Language = 'en' | 'ar';
type DisabilityMode = 'none' | 'hearing' | 'vision';

interface SettingsContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  disabilityMode: DisabilityMode;
  setDisabilityMode: (d: DisabilityMode) => void;
  t: (key: keyof typeof translations['en']) => string;
}

const translations = {
  en: {
    appTitle: "Guardio",
    appSubtitle: "Smart Voltage & Motor Protection System",
    systemNormal: "SYSTEM NORMAL",
    alarmState: "ALARM STATE",
    hardwareStack: "Hardware Stack",
    hardwareDesc: "ESP32, 10k Potentiometer, Relay, Buzzer, LED Indicators.",
    thresholdLogic: "Threshold Logic",
    thresholdDesc: "Normal: < 1.65V (50%). Alarm triggers at \u2265 1.65V, halting relay and sounding buzzer.",
    realTimeTelemetry: "Real-Time Telemetry",
    realTimeDesc: "Streaming data via Web Serial API at 115200 baud directly to Recharts dashboard.",
    liveTelemetryTitle: "Live Telemetry",
    disconnect: "Disconnect",
    connectESP32: "Connect ESP32",
    demoModeActive: "Demo Mode Active",
    relayMotor: "Relay Motor",
    alarmBuzzer: "Alarm Buzzer",
    ledStatus: "LED Status",
    currentVoltage: "Current Voltage",
    voltageOverTime: "Voltage Over Time (V)",
    threshold: "Threshold (1.65V)",
    systemLogs: "System Logs",
    exportPdf: "Export / Print PDF",
    diagnosticReport: "Guardio Diagnostic Report",
    date: "Date:",
    totalLogs: "Total Logs Captured:",
    timestamp: "Timestamp",
    rawPot: "Raw Pot (0-4095)",
    voltage: "Voltage (V)",
    status: "Status",
    noData: "No data captured yet. Connect ESP32 or start Demo Mode.",
    showingLast: "Showing last 20 events.",
    footerText: "Guardio Hardware Project. UI Dashboard.",
    stopped: "STOPPED",
    running: "RUNNING",
    active: "ACTIVE",
    silent: "SILENT",
    redAlarm: "RED (ALARM)",
    blueNormal: "BLUE (NORMAL)",
    normal: "NORMAL",
    alarm: "ALARM",
    a11yNone: "Standard Mode",
    a11yHearing: "Deaf / Hard of Hearing Support",
    a11yVision: "Blind / Low Vision Support",
    speechWarning: "The motor stopped, this is an alarm.",
    speechNormal: "System is back to normal. Motor is running.",
  },
  ar: {
    appTitle: "جاردِيو",
    appSubtitle: "نظام ذكي لحماية الجهد والمحركات",
    systemNormal: "النظام طبيعي",
    alarmState: "حالة إنذار",
    hardwareStack: "المكونات المادية",
    hardwareDesc: "ESP32، مقياس جهد 10k، ريلاي، طنان، مؤشرات ليد.",
    thresholdLogic: "منطق الإنذار",
    thresholdDesc: "طبيعي: < 1.65 فولت (50٪). الإنذار ينطلق عند \u2265 1.65 فولت، يوقف الريلاي ويشغل الطنان.",
    realTimeTelemetry: "قياسات حية",
    realTimeDesc: "تدفق البيانات عبر Web Serial بسرعة 115200 باود مباشرة إلى لوحة التحكم.",
    liveTelemetryTitle: "القياسات الحية",
    disconnect: "قطع الاتصال",
    connectESP32: "توصيل ESP32",
    demoModeActive: "الوضع التجريبي نشط",
    relayMotor: "محرك الريلاي",
    alarmBuzzer: "طنان الإنذار",
    ledStatus: "حالة الليد",
    currentVoltage: "الجهد الحالي",
    voltageOverTime: "الجهد بمرور الوقت (فولت)",
    threshold: "الحد (1.65 فولت)",
    systemLogs: "سجلات النظام",
    exportPdf: "تصدير / طباعة PDF",
    diagnosticReport: "تقرير تشخيص جاردِيو",
    date: "التاريخ:",
    totalLogs: "إجمالي السجلات:",
    timestamp: "الوقت",
    rawPot: "قراءة الخام (0-4095)",
    voltage: "الجهد (فولت)",
    status: "الحالة",
    noData: "لا توجد بيانات بعد. قم بتوصيل ESP32 أو تشغيل الوضع التجريبي.",
    showingLast: "عرض آخر 20 حدث.",
    footerText: "مشروع جاردِيو للأجهزة. لوحة التحكم.",
    stopped: "متوقف",
    running: "يعمل",
    active: "نشط",
    silent: "صامت",
    redAlarm: "أحمر (إنذار)",
    blueNormal: "أزرق (طبيعي)",
    normal: "طبيعي",
    alarm: "إنذار",
    a11yNone: "الوضع القياسي",
    a11yHearing: "دعم الصم وضعاف السمع",
    a11yVision: "دعم المكفوفين وضعاف البصر",
    speechWarning: "تم إيقاف المحرك. هذا إنذار.",
    speechNormal: "عاد النظام إلى طبيعته. المحرك يعمل الآن.",
  }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [language, setLanguage] = useState<Language>('en');
  const [disabilityMode, setDisabilityMode] = useState<DisabilityMode>('none');

  useEffect(() => {
    document.documentElement.className = theme;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [theme, language]);

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || translations['en'][key];
  };

  return (
    <SettingsContext.Provider value={{ theme, setTheme, language, setLanguage, disabilityMode, setDisabilityMode, t }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
