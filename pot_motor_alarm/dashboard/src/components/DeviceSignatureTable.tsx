import { useState, useEffect } from 'react';
import type { TelemetryData } from '../hooks/useSerial';
import { Cpu, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useSettings, type TranslationKey } from '../contexts/SettingsContext';

// Display-only: maps the (unchanged) English prediction strings to translation keys
const NAME_KEYS: Record<string, TranslationKey> = {
  'AC Induction Motor': 'sigAcMotor',
  'Heavy Industrial Pump': 'sigPump',
  'DC Brushed Motor': 'sigDcMotor',
  'Stepper / Servo': 'sigStepper',
  'Unknown Device': 'sigUnknown',
};

const SIGNATURE_KEYS: Record<string, TranslationKey> = {
  'High Variance / Oscillating': 'sigHighVariance',
  'Constant High Load': 'sigConstantHigh',
  'Stable Mid-Current': 'sigStableMid',
  'Pulsing Current': 'sigPulsing',
  'Analyzing...': 'sigAnalyzing',
};

export function DeviceSignatureTable({ data }: { data: TelemetryData[] }) {
  const { t, language } = useSettings();
  const [predictions, setPredictions] = useState<any[]>([]);

  useEffect(() => {
    // Run prediction every 3 seconds to avoid flashing UI
    const interval = setInterval(() => {
      if (data.length < 20) return;
      const windowData = data.slice(-20);

      const avgVolt = windowData.reduce((acc, d) => acc + d.voltage, 0) / windowData.length;

      // Calculate variance
      const variance = windowData.reduce((acc, d) => acc + Math.pow(d.voltage - avgVolt, 2), 0) / windowData.length;
      const stdDev = Math.sqrt(variance);

      let deviceName = "Unknown Device";
      let signature = "Analyzing...";
      let description = "Gathering more telemetry...";

      if (avgVolt < 0.2) {
         // Baseline / Offline
         return;
      } else if (stdDev > 0.5) {
        deviceName = "AC Induction Motor";
        signature = "High Variance / Oscillating";
        description = "Large fluctuations detected, typical of AC inductive loads starting up or stalling.";
      } else if (avgVolt > 2.0 && stdDev < 0.1) {
        deviceName = "Heavy Industrial Pump";
        signature = "Constant High Load";
        description = "Steady high continuous draw indicating a high-torque mechanical load.";
      } else if (avgVolt > 0.5 && avgVolt <= 2.0 && stdDev < 0.2) {
        deviceName = "DC Brushed Motor";
        signature = "Stable Mid-Current";
        description = "Nominal operation detected. Smooth current draw with minimal noise.";
      } else {
        deviceName = "Stepper / Servo";
        signature = "Pulsing Current";
        description = "Intermittent draw pattern identified, typical of position-control motors.";
      }

      setPredictions(prev => {
        // Only add if the device prediction changed from the most recent one
        if (prev.length > 0 && prev[0].deviceName === deviceName) {
          return prev;
        }
        const newPred = {
          id: Date.now(),
          deviceName,
          signature,
          description,
          time: new Date()
        };
        return [newPred, ...prev].slice(0, 5); // keep top 5 history
      });

    }, 3000);

    return () => clearInterval(interval);
  }, [data]);

  if (predictions.length === 0) return null;

  return (
    <div className="g-card h-full">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r rtl:bg-gradient-to-l from-purple-500 to-blue-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]"></div>
      <div className="absolute -bottom-24 -end-24 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="absolute top-0 end-0 p-8 opacity-[0.03] pointer-events-none">
        <Cpu className="w-64 h-64" />
      </div>

      <div className="p-4 sm:p-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="g-iconbox shrink-0">
              <Cpu className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-bold tracking-wide text-foreground">{t('deviceLog')}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{t('aiSignature')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border whitespace-nowrap">
            <Clock className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] font-bold text-secondary-foreground tracking-wider">{t('last24h')}</span>
          </div>
        </div>

        <div className="g-cq">
          <table className="g-rows">
            <thead>
              <tr>
                <th>{t('predictedDevice')}</th>
                <th>{t('currentSignature')}</th>
                <th>{t('time')}</th>
                <th>{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((pred, i) => {
                const nameKey = NAME_KEYS[pred.deviceName];
                const sigKey = SIGNATURE_KEYS[pred.signature];
                return (
                  <tr key={pred.id} data-tone="emerald" data-live={i === 0 ? 'true' : 'false'}>
                    <td>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Cpu className="w-5 h-5 shrink-0 text-purple-500 dark:text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                        <span className="font-medium text-foreground text-sm leading-snug">
                          {nameKey ? t(nameKey) : pred.deviceName}
                        </span>
                        {i === 0 && (
                          <span className="text-[9px] bg-purple-500 text-white px-2 py-0.5 rounded-full uppercase animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.5)]">
                            {t('active')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td data-label={t('currentSignature')}>
                      <span className="text-sm font-medium text-cyan-700 dark:text-cyan-400">
                        {sigKey ? t(sigKey) : pred.signature}
                      </span>
                    </td>
                    <td data-label={t('time')}>
                      <span className="num text-sm text-muted-foreground font-mono">
                        {format(pred.time, 'hh:mm a', language === 'ar' ? { locale: ar } : undefined)}
                      </span>
                    </td>
                    <td>
                      <span className="g-status">
                        <span className="g-dot"></span>
                        {t('normal')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
