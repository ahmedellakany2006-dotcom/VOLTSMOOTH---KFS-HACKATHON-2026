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

  const a11yBtn = (active: boolean, activeCls: string) =>
    `min-h-10 min-w-10 px-2.5 rounded-full transition-colors inline-flex items-center justify-center gap-2 text-sm font-semibold ${
      active ? `${activeCls} text-white` : 'hover:bg-black/10 dark:hover:bg-white/10'
    }`;

  return (
    <div className="min-h-screen relative overflow-x-hidden transition-colors duration-300 font-sans text-foreground">
      {/* Themed futuristic background (follows light / dark) */}
      <div className="g-bg no-print" aria-hidden="true"></div>

      {/* Minimal abstract energy waves using layered CSS borders/glows */}
      <div className="fixed top-1/4 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent shadow-[0_0_20px_rgba(59,130,246,0.3)] -z-10 transform -rotate-2 no-print" aria-hidden="true"></div>
      <div className="fixed top-2/4 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.2)] -z-10 transform rotate-1 no-print" aria-hidden="true"></div>

      {isAlarm && (
        <div className="fixed inset-0 bg-red-900/10 pointer-events-none -z-10 animate-pulse no-print" />
      )}

      {/* A11y Announcer (Speech & Sign Language) */}
      <AccessibilityAnnouncer isAlarm={isAlarm} />

      {/* Settings Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-between items-center gap-3 no-print flex-wrap">

        {/* Disability Toggles */}
        <div role="group" className="flex gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-full border border-border">
          <button
            onClick={() => setDisabilityMode('none')}
            title={t('a11yNone')}
            aria-label={t('a11yNone')}
            aria-pressed={disabilityMode === 'none'}
            className={a11yBtn(disabilityMode === 'none', 'bg-blue-500')}
          >
            <Accessibility className="w-4 h-4" /> <span className="hidden md:inline">{t('a11yNone')}</span>
          </button>
          <button
            onClick={() => setDisabilityMode('hearing')}
            title={t('a11yHearing')}
            aria-label={t('a11yHearing')}
            aria-pressed={disabilityMode === 'hearing'}
            className={a11yBtn(disabilityMode === 'hearing', 'bg-emerald-500')}
          >
            <Ear className="w-4 h-4" /> <span className="hidden md:inline">{t('a11yHearing')}</span>
          </button>
          <button
            onClick={() => setDisabilityMode('vision')}
            title={t('a11yVision')}
            aria-label={t('a11yVision')}
            aria-pressed={disabilityMode === 'vision'}
            className={a11yBtn(disabilityMode === 'vision', 'bg-purple-500')}
          >
            <Eye className="w-4 h-4" /> <span className="hidden md:inline">{t('a11yVision')}</span>
          </button>
        </div>

        {/* Theme & Language Toggles */}
        <div className="flex gap-1">
          <button
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            aria-label={t('settingsLanguage')}
            className="min-h-10 px-3 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors inline-flex items-center gap-2 text-sm font-semibold"
          >
            <Globe className="w-5 h-5" />
            {language === 'en' ? 'العربية' : 'English'}
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={t('settingsTheme')}
            className="min-h-10 min-w-10 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors inline-flex items-center justify-center"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-12">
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

        {/* Premium tables: side by side only when each card gets enough width,
            and a single card takes the full row when the other one is not rendered yet */}
        {(isConnected || isDemoMode) && (
          <div className="g-auto-grid no-print">
            <LiveMonitoringTable data={data} latestData={latestData} />
            <DeviceSignatureTable data={data} />
          </div>
        )}

        {/* Historical Logs & Export */}
        {(isConnected || isDemoMode) && <LogsTable data={data} />}
      </main>

      <footer className="text-center pb-8 px-4 text-sm text-muted-foreground no-print">
        <p>&copy; {new Date().getFullYear()} {t('footerText')}</p>
      </footer>
    </div>
  );
}

export default App;
