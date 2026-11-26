import { Activity, ShieldAlert, Cpu, Zap } from 'lucide-react';
import { cn } from '../lib/utils';
import { useSettings } from '../contexts/SettingsContext';

export function HeroOverview({ currentAlarmState }: { currentAlarmState: boolean }) {
  const { t } = useSettings();

  return (
    <div className="w-full space-y-6 no-print">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            {t('appTitle')}
          </h1>
          <p className="text-muted-foreground mt-2">{t('appSubtitle')}</p>
        </div>
        
        <div className={cn(
          "px-4 py-2 rounded-full flex items-center gap-2 font-mono text-sm transition-all duration-500",
          currentAlarmState 
            ? "bg-red-500/20 text-red-400 border border-red-500/50 neon-glow-red"
            : "bg-blue-500/20 text-blue-400 border border-blue-500/50 neon-glow-blue"
        )}>
          {currentAlarmState ? (
            <><ShieldAlert className="w-4 h-4 animate-pulse" /> {t('alarmState')}</>
          ) : (
            <><Activity className="w-4 h-4" /> {t('systemNormal')}</>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-6 space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Cpu className="w-5 h-5" />
            <h3 className="font-semibold">{t('hardwareStack')}</h3>
          </div>
          <p className="text-sm text-muted-foreground">{t('hardwareDesc')}</p>
        </div>
        
        <div className="glass-panel p-6 space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Zap className="w-5 h-5" />
            <h3 className="font-semibold">{t('thresholdLogic')}</h3>
          </div>
          <p className="text-sm text-muted-foreground">{t('thresholdDesc')}</p>
        </div>
        
        <div className="glass-panel p-6 space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Activity className="w-5 h-5" />
            <h3 className="font-semibold">{t('realTimeTelemetry')}</h3>
          </div>
          <p className="text-sm text-muted-foreground">{t('realTimeDesc')}</p>
        </div>
      </div>
    </div>
  );
}
