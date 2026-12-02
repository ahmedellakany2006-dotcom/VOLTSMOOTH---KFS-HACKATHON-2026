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
      <div className="flex flex-wrap justify-between items-center gap-3 no-print">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{t('systemLogs')}</h2>
        <button
          onClick={() => window.print()}
          className="px-4 min-h-10 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border inline-flex items-center gap-2 text-sm font-semibold transition-colors"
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
        <div className="g-cq overflow-x-auto">
          <table className="g-plain">
            <thead>
              <tr>
                <th>{t('timestamp')}</th>
                <th>{t('rawPot')}</th>
                <th>{t('voltage')}</th>
                <th>{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {displayData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="!py-8 text-center text-muted-foreground">
                    {t('noData')}
                  </td>
                </tr>
              ) : (
                displayData.map((row) => (
                  <tr key={row.timestamp}>
                    <td className="font-mono text-muted-foreground whitespace-nowrap">
                      <span className="num">{format(new Date(row.timestamp), 'HH:mm:ss.SSS')}</span>
                    </td>
                    <td className="font-mono"><span className="num">{row.potValue}</span></td>
                    <td className="font-mono font-semibold whitespace-nowrap">
                      <span className="num">{row.voltage.toFixed(2)}V</span>
                    </td>
                    <td>
                      <span className={cn(
                        "px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap inline-block",
                        row.alarmState
                          ? "bg-red-500/15 text-red-600 dark:text-red-400"
                          : "bg-blue-500/15 text-blue-600 dark:text-blue-400"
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
