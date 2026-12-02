import React from 'react';
import type { TelemetryData } from '../hooks/useSerial';
import { Smartphone, Laptop, Lightbulb, Monitor, Snowflake, WashingMachine, Zap, Activity } from 'lucide-react';
import { useSettings, type TranslationKey } from '../contexts/SettingsContext';

interface LiveMonitoringTableProps {
  data: TelemetryData[];
  latestData: TelemetryData | null;
}

// Display-only: maps the (unchanged) English device / status names to translation keys
const DEVICE_NAME_KEYS: Record<string, TranslationKey> = {
  'Mobile Charger': 'devMobileCharger',
  'Wi-Fi Router': 'devRouter',
  'LED Light System': 'devLedLight',
  'Monitor / Display': 'devMonitor',
  'Air Conditioner': 'devAirConditioner',
  'Washing Machine': 'devWashingMachine',
  'Unknown / Custom Device': 'devUnknown',
  'No Device Detected': 'devNone',
};

const STATUS_KEYS: Record<string, TranslationKey> = {
  Abnormal: 'statusAbnormal',
  Warning: 'statusWarning',
  Normal: 'statusNormal',
  Offline: 'statusOffline',
};

function formatDeviceType(type: string, t: (k: TranslationKey) => string) {
  const m = /^(\d+)V (Device|Range)$/.exec(type);
  if (!m) return type;
  return t(m[2] === 'Range' ? 'voltRange' : 'voltDevice').replace('{n}', m[1]);
}

// Configurable voltage-to-device mapping system
function getDeviceFromVoltage(rawVoltage: number) {
  // Scale the 0-3.3V ADC reading to a realistic 0-240V scale
  const v = (rawVoltage / 3.3) * 240;

  if (v > 2 && v <= 8) return { name: 'Mobile Charger', type: '5V Device', icon: Smartphone, pf: 0.98, currentBase: 0.8 };
  if (v > 8 && v <= 15) return { name: 'Wi-Fi Router', type: '12V Device', icon: Laptop, pf: 0.95, currentBase: 1.5 };
  if (v > 15 && v <= 40) return { name: 'LED Light System', type: '24V Device', icon: Lightbulb, pf: 0.92, currentBase: 0.5 };
  if (v > 100 && v <= 130) return { name: 'Monitor / Display', type: '110V Device', icon: Monitor, pf: 0.90, currentBase: 1.2 };
  if (v > 210 && v <= 225) return { name: 'Air Conditioner', type: '220V Device', icon: Snowflake, pf: 0.82, currentBase: 8.5 };
  if (v > 225 && v <= 240) return { name: 'Washing Machine', type: '230V Device', icon: WashingMachine, pf: 0.75, currentBase: 4.8 };

  return { name: 'Unknown / Custom Device', type: `${v.toFixed(0)}V Range`, icon: Zap, pf: 0.71, currentBase: 2.3 };
}

function getStatusInfo(rawVoltage: number, isAlarm: boolean) {
  if (isAlarm) return { label: 'Abnormal', color: 'red' };

  // Calculate scaled voltage to determine warning bounds
  const v = (rawVoltage / 3.3) * 240;
  // If voltage is dropping unexpectedly or spiking beyond normal 220V bounds
  if ((v > 225 && v < 235) || (v > 15 && v < 20) || (v > 100 && v < 105)) {
    return { label: 'Warning', color: 'amber' };
  }
  return { label: 'Normal', color: 'emerald' };
}

export function LiveMonitoringTable({ data, latestData: _latestData }: LiveMonitoringTableProps) {
  const { t } = useSettings();

  // Process history to find distinct device state changes
  const history = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    const rows = [];
    // Iterate backwards through data to find recent state changes
    for (let i = data.length - 1; i >= 0; i--) {
      const d = data[i];
      const device = getDeviceFromVoltage(d.voltage);
      const status = getStatusInfo(d.voltage, d.alarmState);
      const scaledVolt = ((d.voltage / 3.3) * 240).toFixed(1);

      // Calculate a slightly fluctuating current and PF based on the raw ADC variations
      const noise = (d.voltage % 0.1);
      const current = (device.currentBase + noise).toFixed(1);
      const pf = (device.pf - (noise * 0.1)).toFixed(2);

      const rowData = { id: i, device, status, scaledVolt, current, pf, rawVoltage: d.voltage };

      // Only add to table if it's a different device than the last one added, OR it's the very first row (live data)
      if (rows.length === 0 || rows[rows.length - 1].device.name !== device.name || rows[rows.length - 1].status.label !== status.label) {
        rows.push(rowData);
      }
      if (rows.length >= 5) break;
    }
    return rows;
  }, [data]);

  // If no data yet, show a placeholder row
  const displayRows = history.length > 0 ? history : [{
    id: 'empty',
    device: { name: 'No Device Detected', type: '0V', icon: Activity },
    status: { label: 'Offline', color: 'slate' },
    scaledVolt: '0.0',
    current: '0.0',
    pf: '0.00'
  }];

  // Current status colour drives the glow of the whole card (via data-tone)
  const currentStatusColor = displayRows[0].status.color;

  return (
    <div className="g-card h-full" data-tone={currentStatusColor}>
      <div className="g-card-glow"></div>

      <div className="p-4 sm:p-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="g-iconbox shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-bold tracking-wide text-foreground">{t('liveMonitoring')}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{t('liveMonitoringSub')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 shadow-[0_0_10px_rgba(16,185,129,0.1)] whitespace-nowrap">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{t('liveData')}</span>
          </div>
        </div>

        <div className="g-cq">
          <table className="g-rows">
            <thead>
              <tr>
                <th>{t('deviceName')}</th>
                <th>{t('voltage')}</th>
                <th>{t('currentA')}</th>
                <th>{t('powerFactor')}</th>
                <th>{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row, i) => {
                const isLive = i === 0;
                const nameKey = DEVICE_NAME_KEYS[row.device.name];
                const statusKey = STATUS_KEYS[row.status.label];

                return (
                  <tr key={row.id} data-tone={row.status.color} data-live={isLive ? 'true' : 'false'}>
                    <td>
                      <div className="flex items-center gap-3 min-w-0">
                        <row.device.icon className="w-5 h-5 shrink-0 g-tone-text" />
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-foreground text-sm leading-snug">
                            {nameKey ? t(nameKey) : row.device.name}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatDeviceType(row.device.type, t)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label={t('voltage')}>
                      <span className="num font-mono font-medium text-sm g-tone-text">{row.scaledVolt}</span>
                    </td>
                    <td data-label={t('currentA')}>
                      <span className="num font-mono font-medium text-sm g-tone-text">{row.current}</span>
                    </td>
                    <td data-label={t('powerFactor')}>
                      <span className="num font-mono font-medium text-sm g-tone-text">{row.pf}</span>
                    </td>
                    <td>
                      <span className="g-status">
                        <span className="g-dot"></span>
                        {statusKey ? t(statusKey) : row.status.label}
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
