import { format } from 'date-fns';
import { Download } from 'lucide-react';
import type { TelemetryData } from '../hooks/useSerial';
import { cn } from '../lib/utils';
import { useSettings } from '../contexts/SettingsContext';

export function LogsTable({ data }: { data: TelemetryData[] }) {
  const { t } = useSettings();
  
  // Only show the last 20 rows in UI to prevent lag, but keep full data in state if needed
  const displayData = [...data].reverse().slice(0, 20);

  return (
    <div className="space-y-4 print-text-black">
      <div className="flex justify-between items-center no-print">
        <h2 className="text-2xl font-bold tracking-tight">{t('systemLogs')}</h2>
        <button 
          onClick={() => window.print()}
          className="px-4 py-2 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 flex items-center gap-2 text-sm font-semibold"
        >
          <Download className="w-4 h-4" />
          {t('exportPdf')}
        </button>
      </div>

      {/* Print Only Header */}
      <div className="hidden print:block mb-8">
        <h1 className="text-3xl font-bold border-b pb-4">{t('diagnosticReport')}</h1>
        <div className="mt-4 flex gap-8 text-sm text-gray-600">
          <div><strong>{t('date')}</strong> {format(new Date(), 'yyyy-MM-dd HH:mm:ss')}</div>
          <div><strong>{t('totalLogs')}</strong> {data.length}</div>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right">
            <thead className="text-xs uppercase bg-black/5 dark:bg-white/5 border-b border-border">
              <tr>
                <th className="px-6 py-4">{t('timestamp')}</th>
                <th className="px-6 py-4">{t('rawPot')}</th>
                <th className="px-6 py-4">{t('voltage')}</th>
                <th className="px-6 py-4">{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {displayData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    {t('noData')}
                  </td>
                </tr>
              ) : (
                displayData.map((row) => (
                  <tr key={row.timestamp} className="border-b border-border/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-3 font-mono text-muted-foreground" dir="ltr">
                      {format(new Date(row.timestamp), 'HH:mm:ss.SSS')}
                    </td>
                    <td className="px-6 py-3 font-mono">{row.potValue}</td>
                    <td className="px-6 py-3 font-mono font-semibold">
                      {row.voltage.toFixed(2)}V
                    </td>
                    <td className="px-6 py-3">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-xs font-semibold",
                        row.alarmState ? "bg-red-500/20 text-red-500" : "bg-blue-500/20 text-blue-500"
                      )}>
                        {row.alarmState ? t('alarm') : t('normal')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {data.length > 20 && (
        <p className="text-xs text-muted-foreground text-center no-print">
          {t('showingLast')}
        </p>
      )}
    </div>
  );
}
