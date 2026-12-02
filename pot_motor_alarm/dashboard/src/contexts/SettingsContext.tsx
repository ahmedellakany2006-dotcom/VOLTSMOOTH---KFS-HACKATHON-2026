import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type Theme = 'light' | 'dark';
type Language = 'en' | 'ar';
type DisabilityMode = 'none' | 'hearing' | 'vision';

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

    // ── Connection / controls ──
    webSerialUnsupportedTitle: "Web Serial Unsupported",
    webSerialUnsupportedDesc: "Your browser does not support direct USB connections. Please use Chrome or Edge.",
    connectionFailedTitle: "Connection Failed",
    connectionFailedDesc: "Could not connect to the port. It might be in use or you cancelled the prompt.",
    connectUSB: "Connect USB",
    awaitingPort: "Awaiting Port...",
    connectWiFi: "Connect WiFi",
    demoMode: "Demo Mode",
    stopDemo: "Stop Demo",
    settingsLanguage: "Language",
    settingsTheme: "Toggle theme",

    // ── Dashboard cards ──
    flowPrediction: "Flow Prediction (T+2s)",
    loadTrend: "Load Trend:",
    spiking: "Spiking",
    dropping: "Dropping",
    stable: "Stable",
    nilmTitle: "NILM Predicted Loads",
    standby: "System in Standby",
    devEsp32: "ESP32 Control",
    devMotor: "Main Drive Motor",
    devCooling: "Cooling System",
    devHeater: "Heater Coil",
    devAux: "Auxiliary Load",
    aslLabel: "ASL",
    aslIdle: "IDLE (WAITING FOR ALARM)",

    // ── Live Monitoring table ──
    liveMonitoring: "Live Monitoring",
    liveMonitoringSub: "Real-time electrical parameters",
    liveData: "Live Data",
    deviceName: "Device Name",
    currentA: "Current (A)",
    powerFactor: "Power Factor",
    statusAbnormal: "Abnormal",
    statusWarning: "Warning",
    statusNormal: "Normal",
    statusOffline: "Offline",
    voltDevice: "{n}V Device",
    voltRange: "{n}V Range",
    devMobileCharger: "Mobile Charger",
    devRouter: "Wi-Fi Router",
    devLedLight: "LED Light System",
    devMonitor: "Monitor / Display",
    devAirConditioner: "Air Conditioner",
    devWashingMachine: "Washing Machine",
    devUnknown: "Unknown / Custom Device",
    devNone: "No Device Detected",

    // ── Device Log table ──
    deviceLog: "Device Log",
    aiSignature: "AI Signature Recognition",
    last24h: "Last 24 Hours",
    predictedDevice: "Predicted Device",
    currentSignature: "Current Signature",
    time: "Time",
    sigAcMotor: "AC Induction Motor",
    sigPump: "Heavy Industrial Pump",
    sigDcMotor: "DC Brushed Motor",
    sigStepper: "Stepper / Servo",
    sigUnknown: "Unknown Device",
    sigHighVariance: "High Variance / Oscillating",
    sigConstantHigh: "Constant High Load",
    sigStableMid: "Stable Mid-Current",
    sigPulsing: "Pulsing Current",
    sigAnalyzing: "Analyzing...",
  },
  ar: {
    appTitle: "جاردِيو",
    appSubtitle: "نظام ذكي لحماية الجهد والمحركات",
    systemNormal: "النظام طبيعي",
    alarmState: "حالة إنذار",
    hardwareStack: "المكونات المادية",
    hardwareDesc: "ESP32، مقياس جهد 10k، ريلاي، طنان، مؤشرات ليد.",
    thresholdLogic: "منطق الإنذار",
    // أُعيدت الصياغة بالكلمات بدل الرموز < و ≥ لأنها تنقلب في الاتجاه من اليمين لليسار
    thresholdDesc: "طبيعي: أقل من 1.65 فولت (50٪). ينطلق الإنذار عند 1.65 فولت أو أكثر، فيوقف الريلاي ويشغّل الطنان.",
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
    threshold: "الحد 1.65V",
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

    // ── Connection / controls ──
    webSerialUnsupportedTitle: "Web Serial غير مدعوم",
    webSerialUnsupportedDesc: "متصفحك لا يدعم الاتصال المباشر عبر USB. استخدم Chrome أو Edge.",
    connectionFailedTitle: "فشل الاتصال",
    connectionFailedDesc: "تعذّر الاتصال بالمنفذ. ربما يكون مستخدمًا أو ألغيتَ نافذة الاختيار.",
    connectUSB: "توصيل USB",
    awaitingPort: "في انتظار المنفذ...",
    connectWiFi: "توصيل WiFi",
    demoMode: "الوضع التجريبي",
    stopDemo: "إيقاف التجربة",
    settingsLanguage: "اللغة",
    settingsTheme: "تبديل المظهر",

    // ── Dashboard cards ──
    flowPrediction: "توقّع التدفق (بعد ثانيتين)",
    loadTrend: "اتجاه الحمل:",
    spiking: "ارتفاع حاد",
    dropping: "انخفاض",
    stable: "مستقر",
    nilmTitle: "الأحمال المتوقعة NILM",
    standby: "النظام في وضع الاستعداد",
    devEsp32: "وحدة تحكم ESP32",
    devMotor: "المحرك الرئيسي",
    devCooling: "نظام التبريد",
    devHeater: "ملف التسخين",
    devAux: "حمل مساعد",
    aslLabel: "لغة الإشارة",
    aslIdle: "في الانتظار (بانتظار الإنذار)",

    // ── Live Monitoring table ──
    liveMonitoring: "المراقبة الحية",
    liveMonitoringSub: "القياسات الكهربائية لحظيًا",
    liveData: "بث مباشر",
    deviceName: "اسم الجهاز",
    currentA: "التيار (أمبير)",
    powerFactor: "معامل القدرة",
    statusAbnormal: "غير طبيعي",
    statusWarning: "تحذير",
    statusNormal: "طبيعي",
    statusOffline: "غير متصل",
    voltDevice: "جهاز {n}V",
    voltRange: "نطاق {n}V",
    devMobileCharger: "شاحن موبايل",
    devRouter: "راوتر Wi-Fi",
    devLedLight: "نظام إضاءة LED",
    devMonitor: "شاشة عرض",
    devAirConditioner: "مكيّف هواء",
    devWashingMachine: "غسّالة",
    devUnknown: "جهاز غير معروف / مخصص",
    devNone: "لم يتم اكتشاف جهاز",

    // ── Device Log table ──
    deviceLog: "سجل الأجهزة",
    aiSignature: "التعرّف على البصمة بالذكاء الاصطناعي",
    last24h: "آخر 24 ساعة",
    predictedDevice: "الجهاز المتوقع",
    currentSignature: "البصمة الحالية",
    time: "الوقت",
    sigAcMotor: "محرك حثّي AC",
    sigPump: "مضخة صناعية ثقيلة",
    sigDcMotor: "محرك DC بفرش",
    sigStepper: "ستيبر / سيرفو",
    sigUnknown: "جهاز غير معروف",
    sigHighVariance: "تذبذب عالٍ / متقلّب",
    sigConstantHigh: "حمل عالٍ ثابت",
    sigStableMid: "تيار متوسط مستقر",
    sigPulsing: "تيار نبضي",
    sigAnalyzing: "جارٍ التحليل...",
  },
};

export type TranslationKey = keyof typeof translations['en'];

interface SettingsContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  disabilityMode: DisabilityMode;
  setDisabilityMode: (d: DisabilityMode) => void;
  t: (key: TranslationKey) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const LANG_KEY = 'guardio-language';
const THEME_KEY = 'guardio-theme';

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return allowed.includes(v as T) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => readStored(THEME_KEY, ['light', 'dark'] as const, 'dark'));
  const [language, setLanguage] = useState<Language>(() => readStored(LANG_KEY, ['en', 'ar'] as const, 'en'));
  const [disabilityMode, setDisabilityMode] = useState<DisabilityMode>('none');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    root.lang = language;
    try {
      localStorage.setItem(THEME_KEY, theme);
      localStorage.setItem(LANG_KEY, language);
    } catch {
      /* storage unavailable: keep working without persistence */
    }
  }, [theme, language]);

  const t = useCallback(
    (key: TranslationKey) => translations[language][key] || translations['en'][key],
    [language]
  );

  const value = useMemo(
    () => ({ theme, setTheme, language, setLanguage, disabilityMode, setDisabilityMode, t }),
    [theme, language, disabilityMode, t]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
