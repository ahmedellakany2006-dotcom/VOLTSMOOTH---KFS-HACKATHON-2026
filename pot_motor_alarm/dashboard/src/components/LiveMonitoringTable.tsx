import React from 'react';
import type { TelemetryData } from '../hooks/useSerial';
import { Smartphone, Laptop, Lightbulb, Monitor, Snowflake, WashingMachine, Zap, Activity } from 'lucide-react';
import { cn } from '../lib/utils';

interface LiveMonitoringTableProps {
  data: TelemetryData[];
  latestData: TelemetryData | null;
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

  // Get current status color for the overall card glow
  const currentStatusColor = displayRows[0].status.color;
  
  const glowMap = {
    emerald: 'shadow-[0_0_40px_rgba(16,185,129,0.15)] border-emerald-500/30',
    amber: 'shadow-[0_0_40px_rgba(245,158,11,0.15)] border-amber-500/30',
    red: 'shadow-[0_0_50px_rgba(239,68,68,0.25)] border-red-500/50',
    slate: 'shadow-[0_0_40px_rgba(59,130,246,0.1)] border-blue-500/20'
  };
  
  const bgGlowMap = {
    emerald: 'bg-emerald-600/10',
    amber: 'bg-amber-600/10',
    red: 'bg-red-600/15',
    slate: 'bg-blue-600/10'
  };

  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl bg-[#0a0f1c]/80 backdrop-blur-2xl transition-all duration-700 h-full border",
      glowMap[currentStatusColor as keyof typeof glowMap]
    )}>
      {/* Decorative gradient & glow reacting to status */}
      <div className={cn(
        "absolute -top-24 -left-24 w-64 h-64 rounded-full blur-[80px] pointer-events-none transition-colors duration-700",
        bgGlowMap[currentStatusColor as keyof typeof bgGlowMap]
      )}></div>

      <div className="p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-xl border transition-colors duration-700",
              currentStatusColor === 'emerald' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]' :
              currentStatusColor === 'amber' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.2)]' :
              currentStatusColor === 'red' ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.3)]' :
              'bg-blue-500/10 text-blue-400 border-blue-500/20'
            )}>
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-wide text-white">Live Monitoring</h3>
              <p className="text-xs text-slate-400 mt-0.5">Real-time electrical parameters</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Live Data</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-4">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-[11px] tracking-widest text-slate-400 uppercase">
                <th className="pb-2 pl-4 font-semibold w-1/3">Device Name</th>
                <th className="pb-2 font-semibold text-center w-1/6">Voltage (V)</th>
                <th className="pb-2 font-semibold text-center w-1/6">Current (A)</th>
                <th className="pb-2 font-semibold text-center w-1/6">Power Factor</th>
                <th className="pb-2 font-semibold text-right pr-4 w-1/6">Status</th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row, i) => {
                const isLive = i === 0;
                
                const borderColor = 
                  row.status.color === 'emerald' ? 'border-emerald-500/30' :
                  row.status.color === 'amber' ? 'border-amber-500/40' :
                  row.status.color === 'red' ? 'border-red-500/50' :
                  'border-white/5';
                  
                const bgShadow = 
                  row.status.color === 'emerald' ? 'shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]' :
                  row.status.color === 'amber' ? 'shadow-[inset_0_0_20px_rgba(245,158,11,0.1)]' :
                  row.status.color === 'red' ? 'shadow-[inset_0_0_20px_rgba(239,68,68,0.15)] bg-red-500/[0.02]' :
                  '';
                  
                const textColor = 
                  row.status.color === 'emerald' ? 'text-emerald-400' :
                  row.status.color === 'amber' ? 'text-amber-400' :
                  row.status.color === 'red' ? 'text-red-400' :
                  'text-slate-400';
                  
                const bgClass = isLive ? "bg-white/[0.03]" : "bg-transparent opacity-70 hover:opacity-100";

                return (
                  <tr key={row.id} className="group transition-all duration-500">
                    <td className={cn("py-3 pl-4 border-y border-l rounded-l-xl transition-all duration-300", borderColor, bgShadow, bgClass)}>
                      <div className="flex items-center gap-3">
                        <row.device.icon className={cn("w-5 h-5", textColor)} />
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-200 tracking-wide text-sm whitespace-nowrap">{row.device.name}</span>
                          <span className="text-[10px] text-slate-500">{row.device.type}</span>
                        </div>
                      </div>
                    </td>
                    <td className={cn("py-3 text-center border-y transition-all duration-300", borderColor, bgShadow, bgClass)}>
                      <span className={cn("font-mono font-medium text-sm", textColor)}>{row.scaledVolt}</span>
                    </td>
                    <td className={cn("py-3 text-center border-y transition-all duration-300", borderColor, bgShadow, bgClass)}>
                      <span className={cn("font-mono font-medium text-sm", textColor)}>{row.current}</span>
                    </td>
                    <td className={cn("py-3 text-center border-y transition-all duration-300", borderColor, bgShadow, bgClass)}>
                      <span className={cn("font-mono font-medium text-sm", textColor)}>{row.pf}</span>
                    </td>
                    <td className={cn("py-3 pr-4 text-right border-y border-r rounded-r-xl transition-all duration-300", borderColor, bgShadow, bgClass)}>
                       <div className="flex items-center justify-end gap-2">
                         <div className={cn(
                           "w-2 h-2 rounded-full",
                           row.status.color === 'emerald' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' :
                           row.status.color === 'amber' ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]' :
                           row.status.color === 'red' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' :
                           'bg-slate-500'
                         )}></div>
                         <span className={cn("text-xs font-bold tracking-wider uppercase", textColor)}>
                           {row.status.label}
                         </span>
                       </div>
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