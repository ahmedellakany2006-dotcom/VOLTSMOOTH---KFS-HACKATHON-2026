import { useSerial } from './hooks/useSerial';
import { HeroOverview } from './components/HeroOverview';
import { LiveDashboard } from './components/LiveDashboard';
import { LogsTable } from './components/LogsTable';
import { DeviceSignatureTable } from './components/DeviceSignatureTable';
import { LiveMonitoringTable } from './components/LiveMonitoringTable';
import { useSettings } from './contexts/SettingsContext';
import { Moon, Sun, Globe, Ear, Eye, Accessibility } from 'lucide-react';
import { useEffect, useRef } from 'react';

function AccessibilityAnnouncer({ isAlarm }: { isAlarm: boolean }) {
  const { disabilityMode, language, t } = useSettings();
  const prevAlarm = useRef(false);

  useEffect(() => {
    // Ensure voices are loaded to prevent silence on first run
    window.speechSynthesis.getVoices();
    
    if (disabilityMode === 'vision' && isAlarm !== prevAlarm.current) {
      if (isAlarm) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = t('speechWarning');
        
        const voices = window.speechSynthesis.getVoices();
        if (language === 'ar') {
          msg.lang = 'ar-SA';
          const arVoice = voices.find(v => v.lang.startsWith('ar'));
          if (arVoice) msg.voice = arVoice;
        } else {
          msg.lang = 'en-US';
        }
        
        msg.rate = 0.9; // More professional pace
        window.speechSynthesis.speak(msg);
      }
    }
    prevAlarm.current = isAlarm;
  }, [isAlarm, disabilityMode, language, t]);

  return null;
}

function App() {
  const { 
    isConnected, 
    connectionState,
    isDemoMode, 
    setIsDemoMode,
    connectUSB,
    connectWiFi, 
    disconnect, 
    data, 
    latestData 
  } = useSerial();
  
  const { theme, setTheme, language, setLanguage, disabilityMode, setDisabilityMode, t } = useSettings();

  const isAlarm = latestData?.alarmState || false;

  return (
    <div className="min-h-screen relative overflow-hidden transition-colors duration-300 font-sans text-slate-200">
      {/* Premium Futuristic Background */}
      <div className="fixed inset-0 bg-[#050812] -z-20 no-print"></div>
      
      {/* Soft ambient lighting gradients */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-[#050812]/80 to-[#050812] -z-10 no-print"></div>
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent -z-10 no-print"></div>
      
      {/* Minimal abstract energy waves using layered CSS borders/glows */}
      <div className="fixed top-1/4 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/10 to-transparent shadow-[0_0_20px_rgba(59,130,246,0.3)] -z-10 transform -rotate-2 no-print"></div>
      <div className="fixed top-2/4 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/10 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.2)] -z-10 transform rotate-1 no-print"></div>

      {isAlarm && (
        <div className="fixed inset-0 bg-red-900/10 pointer-events-none -z-10 animate-pulse no-print" />
      )}

      {/* A11y Announcer (Speech & Sign Language) */}
      <AccessibilityAnnouncer isAlarm={isAlarm} />

      {/* Settings Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-between gap-4 no-print flex-wrap">
        
        {/* Disability Toggles */}
        <div className="flex gap-2 bg-black/5 dark:bg-white/5 p-1 rounded-full border border-border">
          <button 
            onClick={() => setDisabilityMode('none')}
            className={`p-2 rounded-full transition-colors flex items-center gap-2 text-sm font-semibold ${disabilityMode === 'none' ? 'bg-blue-500 text-white' : 'hover:bg-black/10 dark:hover:bg-white/10'}`}
          >
            <Accessibility className="w-4 h-4" /> <span className="hidden sm:inline">{t('a11yNone')}</span>
          </button>
          <button 
            onClick={() => setDisabilityMode('hearing')}
            className={`p-2 rounded-full transition-colors flex items-center gap-2 text-sm font-semibold ${disabilityMode === 'hearing' ? 'bg-emerald-500 text-white' : 'hover:bg-black/10 dark:hover:bg-white/10'}`}
          >
            <Ear className="w-4 h-4" /> <span className="hidden sm:inline">{t('a11yHearing')}</span>
          </button>
          <button 
            onClick={() => setDisabilityMode('vision')}
            className={`p-2 rounded-full transition-colors flex items-center gap-2 text-sm font-semibold ${disabilityMode === 'vision' ? 'bg-purple-500 text-white' : 'hover:bg-black/10 dark:hover:bg-white/10'}`}
          >
            <Eye className="w-4 h-4" /> <span className="hidden sm:inline">{t('a11yVision')}</span>
          </button>
        </div>

        {/* Theme & Language Toggles */}
        <div className="flex gap-2">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex items-center gap-2 text-sm font-semibold"
          >
            <Globe className="w-5 h-5" />
            {language === 'en' ? 'العربية' : 'English'}
          </button>
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Header / Landing Section */}
        <HeroOverview currentAlarmState={isAlarm} />

        {/* Real-time Dashboard */}
        <LiveDashboard 
          data={data}
          latestData={latestData}
          isConnected={isConnected}
          isDemoMode={isDemoMode}
          setIsDemoMode={setIsDemoMode}
          connectionState={connectionState}
          onConnectUSB={connectUSB}
          onConnectWiFi={connectWiFi}
          onDisconnect={disconnect}
        />

        {/* Two-Column Premium Tables */}
        {(isConnected || isDemoMode) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
            <LiveMonitoringTable data={data} latestData={latestData} />
            <DeviceSignatureTable data={data} />
          </div>
        )}

        {/* Historical Logs & Export */}
        {(isConnected || isDemoMode) && <LogsTable data={data} />}
      </main>
      
      <footer className="text-center pb-8 text-sm text-muted-foreground no-print">
        <p>&copy; {new Date().getFullYear()} {t('footerText')}</p>
      </footer>
    </div>
  );
}

export default App;
