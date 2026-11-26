import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Settings, Bell, Circle, Zap, Activity, TrendingUp, TrendingDown, Minus, Layers, Fan, Thermometer, Cpu } from 'lucide-react';
import type { TelemetryData } from '../hooks/useSerial';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { sendTelegramMessage } from '../lib/telegram';
import { useSettings } from '../contexts/SettingsContext';
import { useEffect, useRef } from 'react';

function AmbientSound({ isAlarm }: { isAlarm: boolean }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const startAudio = () => {
      if (!ctxRef.current) {
        ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };
    window.addEventListener('click', startAudio, { once: true });
    return () => window.removeEventListener('click', startAudio);
  }, []);

  useEffect(() => {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    
    const playPing = () => {
      if (!ctxRef.current || ctxRef.current.state !== 'running') return;
      const t = ctxRef.current.currentTime;
      const osc = ctxRef.current.createOscillator();
      const gain = ctxRef.current.createGain();
      osc.connect(gain);
      gain.connect(ctxRef.current.destination);
      
      if (isAlarm) {
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(400, t + 0.3);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.05);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
      } else {
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.exponentialRampToValueAtTime(200, t + 0.5);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.02, t + 0.1);
        gain.gain.linearRampToValueAtTime(0, t + 0.5);
        osc.start(t);
        osc.stop(t + 0.5);
      }
    };

    intervalRef.current = window.setInterval(playPing, isAlarm ? 1000 : 4000);
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
  }, [isAlarm]);

  return null;
}

interface LiveDashboardProps {
  data: TelemetryData[];
  latestData: TelemetryData | null;
  isConnected: boolean;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  connectionState: 'idle' | 'connecting' | 'error' | 'unsupported';
  onConnectUSB: () => void;
  onConnectWiFi: () => void;
  onDisconnect: () => void;
}

export function LiveDashboard({ data, latestData, isConnected, isDemoMode, setIsDemoMode, connectionState, onConnectUSB, onConnectWiFi, onDisconnect }: LiveDashboardProps) {
  const { t, language, disabilityMode } = useSettings();
  const currentVal = latestData?.voltage || 0;
  const isAlarm = latestData?.alarmState || false;

  const handleDisconnect = async () => {
    try {
      window.print();
      const peakVoltage = data.length > 0 ? Math.max(...data.map(d => d.voltage)).toFixed(2) : '0.00';
      const alarmCount = data.filter(d => d.alarmState).length;
      const message = `${t('appTitle')} Session Ended.\nPeak Voltage: ${peakVoltage}V\nTotal Alarms: ${alarmCount}`;
      await sendTelegramMessage(message);
    } catch (e) {
      console.error(e);
    } finally {
      onDisconnect();
    }
  };

  return (
    <div className="space-y-6">
      {connectionState === 'unsupported' && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center justify-between shadow-[0_0_20px_rgba(239,68,68,0.2)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-red-400 font-bold">Web Serial Unsupported</h4>
              <p className="text-sm text-red-300/80">Your browser does not support direct USB connections. Please use Chrome or Edge.</p>
            </div>
          </div>
        </div>
      )}

      {connectionState === 'error' && (
        <div className="bg-orange-500/10 border border-orange-500/50 rounded-xl p-4 flex items-center gap-3 shadow-[0_0_20px_rgba(249,115,22,0.2)] animate-pulse">
          <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-orange-400 font-bold">Connection Failed</h4>
            <p className="text-sm text-orange-300/80">Could not connect to the port. It might be in use or you cancelled the prompt.</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 no-print">
        <h2 className="text-2xl font-bold tracking-tight">{t('liveTelemetryTitle')}</h2>
        <div className="flex gap-4 flex-wrap">
          {!isConnected && !isDemoMode ? (
            <>
              <button
                onClick={onConnectUSB}
                disabled={connectionState === 'connecting'}
                className="px-4 py-2 rounded-md font-semibold transition-all flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-500 neon-glow-blue disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {connectionState === 'connecting' ? <Activity className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                {connectionState === 'connecting' ? 'Awaiting Port...' : 'Connect USB'}
              </button>
              <button
                onClick={onConnectWiFi}
                className="px-4 py-2 rounded-md font-semibold transition-all flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
              >
                <Activity className="w-4 h-4" />
                Connect WiFi (192.168.4.1)
              </button>
              <button
                onClick={() => setIsDemoMode(true)}
                className="px-4 py-2 rounded-md font-semibold transition-all flex items-center gap-2 bg-yellow-600 text-white hover:bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]"
              >
                <Activity className="w-4 h-4" />
                Demo Mode
              </button>
            </>
          ) : isConnected ? (
            <button
              onClick={handleDisconnect}
              className="px-4 py-2 rounded-md font-semibold transition-all flex items-center gap-2 bg-red-500/20 text-red-500 hover:bg-red-500/30 border border-red-500/50"
            >
              <Zap className="w-4 h-4" />
              {t('disconnect')}
            </button>
          ) : isDemoMode ? (
            <button
              onClick={() => setIsDemoMode(false)}
              className="px-4 py-2 rounded-md font-semibold transition-all flex items-center gap-2 bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border border-yellow-500/50"
            >
              <Activity className="w-4 h-4" />
              Stop Demo
            </button>
          ) : null}
          
          {isDemoMode && !isConnected && (
            <div className="px-4 py-2 rounded-md bg-yellow-500/20 text-yellow-600 dark:text-yellow-500 border border-yellow-500/50 flex items-center gap-2 text-sm">
              <Activity className="w-4 h-4 animate-spin-slow" /> {t('demoModeActive')}
            </div>
          )}
        </div>
      </div>

      {(isConnected || isDemoMode) && (
        <div className="relative grid grid-cols-1 lg:grid-cols-4 gap-6">
          <AmbientSound isAlarm={isAlarm} />
          
          {/* Animated Background Orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl z-0 mix-blend-screen opacity-50 dark:opacity-20">
            <div className={cn(
              "absolute -top-[50%] -left-[20%] w-[100%] h-[150%] rounded-full blur-[120px] transition-all duration-[2000ms]",
              isAlarm ? "bg-red-500/40 animate-pulse scale-110" : "bg-blue-500/20"
            )} style={{ animationDuration: isAlarm ? '1s' : '0s' }} />
            <div className={cn(
              "absolute -bottom-[50%] -right-[20%] w-[100%] h-[150%] rounded-full blur-[120px] transition-all duration-[2000ms]",
              isAlarm ? "bg-orange-600/40 animate-pulse scale-110" : "bg-emerald-500/20"
            )} style={{ animationDuration: isAlarm ? '1.5s' : '0s', animationDelay: '0.5s' }} />
          </div>

          {/* Status Panel */}
          <div className="lg:col-span-1 space-y-4 relative z-10">
            <StatusCard 
              title={t('relayMotor')}
              value={latestData?.relayState === 'RUNNING' ? t('running') : t('stopped')} 
              icon={<Settings className={cn("w-6 h-6", latestData?.relayState === 'RUNNING' && "animate-spin")} />}
              isActive={latestData?.relayState === 'RUNNING'}
              activeColor="text-emerald-500 dark:text-emerald-400"
            />
            <StatusCard 
              title={t('alarmBuzzer')}
              value={isAlarm ? t('active') : t('silent')} 
              icon={<Bell className={cn("w-6 h-6", isAlarm && "animate-bounce")} />}
              isActive={isAlarm}
              activeColor="text-red-500"
            />
            <StatusCard 
              title={t('ledStatus')}
              value={isAlarm ? t('redAlarm') : t('blueNormal')} 
              icon={<Circle className={cn("w-6 h-6 fill-current")} />}
              isActive={true}
              activeColor={isAlarm ? "text-red-500" : "text-blue-500"}
            />
            
            <div className="glass-panel p-6 flex flex-col items-center justify-center space-y-2 relative overflow-hidden">
               <div className="text-sm text-muted-foreground z-10">{t('currentVoltage')}</div>
               <div className={cn(
                 "text-5xl font-mono font-bold z-10 transition-colors duration-300",
                 isAlarm ? "text-red-500" : "text-blue-500"
               )}>
                 {currentVal.toFixed(2)}V
               </div>
               <div className={cn(
                 "absolute inset-0 opacity-10 transition-colors duration-500",
                 isAlarm ? "bg-red-500" : "bg-blue-500"
               )} />
            </div>

            {/* Predictive Analytics Card */}
            <PredictionCard data={data} currentVal={currentVal} />
            
            {/* NILM Load Disaggregation Card */}
            <LoadDisaggregationCard currentVal={currentVal} />
          </div>

          {/* Chart Panel */}
          <div className="lg:col-span-3 glass-panel p-6 h-[400px] flex flex-col print-text-black relative z-10" dir="ltr">
            <h3 className="font-semibold mb-4 text-muted-foreground" dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('voltageOverTime')}
            </h3>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#888" opacity={0.3} className="no-print" />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(val) => format(new Date(val), 'HH:mm:ss')} 
                    stroke="#888" 
                  />
                  <YAxis domain={[0, 3.3]} stroke="#888" />
                  <Tooltip 
                    labelFormatter={(val: any) => format(new Date(val), 'HH:mm:ss.SSS')}
                    contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                  />
                  <ReferenceLine y={1.65} label={t('threshold')} stroke="#ef4444" strokeDasharray="3 3" />
                  <Line 
                    type="monotone" 
                    dataKey="voltage" 
                    stroke={isAlarm ? "#ef4444" : "#3b82f6"} 
                    strokeWidth={3}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
      
      {(isConnected || isDemoMode) && disabilityMode === 'hearing' && (
        <div className="relative z-10 w-full mt-6">
          <ASLMonitor isAlarm={isAlarm} />
        </div>
      )}
    </div>
  );
}

function ASLMonitor({ isAlarm }: { isAlarm: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { t } = useSettings();

  useEffect(() => {
    if (videoRef.current) {
      if (isAlarm) {
        videoRef.current.play().catch(e => console.warn("Video blocked:", e));
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isAlarm]);

  return (
    <div className={cn(
      "glass-panel p-6 flex flex-col items-center justify-center transition-all duration-500 w-full",
      isAlarm ? "border-red-500/50 bg-red-900/10 shadow-[0_0_30px_rgba(220,38,38,0.3)]" : "border-black/5 dark:border-white/10"
    )}>
      <h3 className={cn("font-bold mb-4 text-xl tracking-widest", isAlarm ? "text-red-500" : "text-muted-foreground")}>
        {isAlarm ? "⚠ ASL: " + t('alarm') + " ⚠" : "ASL: " + t('normal')}
      </h3>
      <div className="rounded-xl overflow-hidden border-2 border-white/10 relative bg-black w-full max-w-2xl aspect-video flex items-center justify-center shadow-2xl">
        <video 
          ref={videoRef}
          src="/asl-video.mp4" 
          className="w-full h-full object-cover"
          muted 
          playsInline
          loop
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const errorMsg = document.getElementById('asl-error-msg');
            if (errorMsg) errorMsg.style.display = 'flex';
          }}
        />
        <div id="asl-error-msg" className="hidden absolute inset-0 bg-black/90 flex-col items-center justify-center text-center p-6 text-white border-2 border-dashed border-red-500/50">
          <p className="font-bold text-red-400 mb-2">Video File Not Found</p>
          <p className="text-sm text-gray-300">To fix the black screen, place your own MP4 video file named <strong className="text-white bg-white/20 px-2 py-1 rounded">asl-video.mp4</strong> inside the <strong className="text-white bg-white/20 px-2 py-1 rounded">dashboard/public/</strong> folder.</p>
        </div>
        {!isAlarm && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center transition-opacity duration-300">
            <span className="bg-black/90 border border-white/20 text-white px-6 py-3 rounded-full text-sm font-bold tracking-widest uppercase backdrop-blur-md">
              IDLE (WAITING FOR ALARM)
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusCard({ title, value, icon, isActive, activeColor }: { title: string, value: string, icon: React.ReactNode, isActive: boolean, activeColor: string }) {
  return (
    <div className={cn(
      "glass-panel p-4 flex items-center justify-between transition-all duration-300",
      isActive ? `border-${activeColor.split('-')[1]}-500/50` : "border-black/5 dark:border-white/10"
    )}>
      <div className="flex items-center gap-4">
        <div className={cn("p-2 rounded-lg bg-black/5 dark:bg-white/5", isActive ? activeColor : "text-muted-foreground")}>
          {icon}
        </div>
        <div>
          <div className="text-sm text-muted-foreground">{title}</div>
          <div className={cn("font-bold", isActive ? activeColor : "text-foreground")}>{value}</div>
        </div>
      </div>
    </div>
  );
}

function PredictionCard({ data, currentVal }: { data: TelemetryData[], currentVal: number }) {
  // Predictive Analytics Logic
  // Look at the last 20 data points (~2 seconds at 10fps) to determine the trend
  const recentData = data.slice(-20);
  let predictedVoltage = currentVal;
  let trend: 'rising' | 'falling' | 'stable' = 'stable';
  let rateOfChange = 0;

  if (recentData.length > 5) {
    const first = recentData[0];
    const last = recentData[recentData.length - 1];
    const dt = (last.timestamp - first.timestamp) / 1000; // time delta in seconds
    const dv = last.voltage - first.voltage;
    
    if (dt > 0) {
      rateOfChange = dv / dt; // volts per second
      // Predict voltage 2 seconds into the future
      predictedVoltage = currentVal + (rateOfChange * 2);
    }

    if (rateOfChange > 0.05) trend = 'rising';
    else if (rateOfChange < -0.05) trend = 'falling';
  }

  // Cap prediction at theoretical limits
  predictedVoltage = Math.max(0, Math.min(3.3, predictedVoltage));

  return (
    <div className="glass-panel p-4 relative overflow-hidden group">
      <div className="flex items-start justify-between relative z-10">
        <div>
          <div className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-1">
            Flow Prediction (T+2s)
          </div>
          <div className={cn(
            "text-2xl font-black font-mono transition-colors",
            predictedVoltage >= 1.65 ? "text-red-500" : "text-blue-500"
          )}>
            {predictedVoltage.toFixed(2)}V
          </div>
        </div>
        
        <div className={cn(
          "p-2 rounded-xl",
          trend === 'rising' ? "bg-red-500/20 text-red-500" : 
          trend === 'falling' ? "bg-emerald-500/20 text-emerald-500" : 
          "bg-blue-500/20 text-blue-500"
        )}>
          {trend === 'rising' && <TrendingUp className="w-5 h-5 animate-bounce" />}
          {trend === 'falling' && <TrendingDown className="w-5 h-5 animate-pulse" />}
          {trend === 'stable' && <Minus className="w-5 h-5 opacity-50" />}
        </div>
      </div>

      <div className="mt-3 text-xs font-medium flex items-center justify-between relative z-10">
        <span className="text-muted-foreground">Load Trend:</span>
        <span className={cn(
          "px-2 py-0.5 rounded-sm font-bold uppercase",
          trend === 'rising' ? "bg-red-500 text-white" : 
          trend === 'falling' ? "bg-emerald-500 text-white" : 
          "text-blue-500"
        )}>
          {trend === 'rising' ? 'Spiking' : trend === 'falling' ? 'Dropping' : 'Stable'}
        </span>
      </div>

      {/* Decorative background graph element */}
      <div className="absolute -bottom-4 -right-4 opacity-[0.03] dark:opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-500">
        <Activity className="w-32 h-32" />
      </div>
    </div>
  );
}

function LoadDisaggregationCard({ currentVal }: { currentVal: number }) {
  // Non-Intrusive Load Monitoring (NILM) Mock Algorithm
  // Predicts which standard components are running to cause this voltage draw
  
  let devices: { name: string, icon: any, draw: number, color: string }[] = [];
  let remaining = currentVal;

  // Always running control board
  devices.push({ name: 'ESP32 Control', icon: Cpu, draw: 0.1, color: 'text-blue-500' });
  remaining -= 0.1;

  if (remaining >= 1.2) {
    devices.push({ name: 'Main Drive Motor', icon: Settings, draw: 1.2, color: 'text-purple-500' });
    remaining -= 1.2;
  }
  if (remaining >= 0.8) {
    devices.push({ name: 'Cooling System', icon: Fan, draw: 0.8, color: 'text-emerald-500' });
    remaining -= 0.8;
  }
  if (remaining >= 0.5) {
    devices.push({ name: 'Heater Coil', icon: Thermometer, draw: 0.5, color: 'text-red-500' });
    remaining -= 0.5;
  }
  if (remaining > 0.1) {
    devices.push({ name: 'Auxiliary Load', icon: Zap, draw: remaining, color: 'text-yellow-500' });
  }

  return (
    <div className="glass-panel p-4 relative overflow-hidden group col-span-full md:col-span-1 lg:col-span-1">
      <div className="flex items-center gap-2 mb-3 relative z-10 text-muted-foreground">
        <Layers className="w-4 h-4" />
        <div className="text-xs font-bold tracking-widest uppercase">NILM Predicted Loads</div>
      </div>

      <div className="space-y-3 relative z-10">
        {devices.map((dev, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <dev.icon className={cn("w-4 h-4", dev.color)} />
              <span className="text-sm font-medium">{dev.name}</span>
            </div>
            <span className="text-sm font-mono text-muted-foreground">{dev.draw.toFixed(2)}V</span>
          </div>
        ))}
        {currentVal < 0.15 && (
           <div className="text-sm text-muted-foreground italic text-center py-2">System in Standby</div>
        )}
      </div>

      <div className="absolute top-0 right-0 p-6 opacity-[0.03] dark:opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-500">
        <Layers className="w-24 h-24" />
      </div>
    </div>
  );
}
