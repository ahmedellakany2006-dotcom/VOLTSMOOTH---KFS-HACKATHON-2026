import { useState, useEffect } from 'react';
import type { TelemetryData } from '../hooks/useSerial';
import { Cpu, Clock } from 'lucide-react';
import { format } from 'date-fns';

export function DeviceSignatureTable({ data }: { data: TelemetryData[] }) {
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
    <div className="relative overflow-hidden rounded-2xl border border-purple-500/20 bg-[#0a0f1c]/90 shadow-[0_0_40px_rgba(168,85,247,0.1)] backdrop-blur-xl transition-all duration-500 h-full">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]"></div>
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px] pointer-events-none"></div>
      
      <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none">
        <Cpu className="w-64 h-64" />
      </div>
      
      <div className="p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-wide text-white">Device Log</h3>
              <p className="text-xs text-purple-200/60 mt-0.5">AI Signature Recognition</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700">
            <Clock className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-300 tracking-wider">Last 24 Hours</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[11px] tracking-widest text-purple-200/50 uppercase">
                <th className="pb-4 pl-4 font-semibold whitespace-nowrap">Predicted Device</th>
                <th className="pb-4 font-semibold whitespace-nowrap">Current Signature</th>
                <th className="pb-4 font-semibold whitespace-nowrap text-center">Time</th>
                <th className="pb-4 font-semibold whitespace-nowrap text-right pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {predictions.map((pred, i) => (
                <tr key={pred.id} className="group hover:bg-white/[0.03] transition-colors duration-300">
                  <td className="py-4 pl-4">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-5 h-5 text-purple-400 group-hover:text-purple-300 transition-colors drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                      <span className="font-medium text-slate-200 tracking-wide text-sm">{pred.deviceName}</span>
                      {i === 0 && <span className="ml-2 text-[9px] bg-purple-500 text-white px-2 py-0.5 rounded-full uppercase animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.5)]">Active</span>}
                    </div>
                  </td>
                  <td className="py-4 text-sm font-medium text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.3)]">{pred.signature}</td>
                  <td className="py-4 text-center">
                    <span className="text-sm text-slate-400 font-mono">{format(pred.time, 'hh:mm a')}</span>
                  </td>
                  <td className="py-4 text-right pr-4">
                     <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold tracking-wider">
                       Normal
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}