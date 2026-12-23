import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

interface Window {
  day: number; // 0=Sun..6=Sat
  start: string; // "HH:MM"
  end: string;
}

interface QuietMode {
  suppress_all_notifications: boolean;
  session_prep_only?: boolean;
  risk_flag_override: boolean;
  availability_windows: Window[];
}

const DEFAULTS: QuietMode = {
  suppress_all_notifications: false,
  risk_flag_override: true,
  availability_windows: [],
};

export function QuietModeCard() {
  const { t } = useTranslation('therapist');
  const DAYS = t('quietModeCard.daysShort', { returnObjects: true }) as string[];
  const { user } = useAuth();
  const { toast } = useToast();
  const [config, setConfig] = useState<QuietMode>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('therapist_quiet_mode')
      .eq('id', user.id)
      .single()
      .then(({ data, error }) => {
        setLoadFailed(!!error);
        if (error) return;
        const raw = (data as any)?.therapist_quiet_mode;
        if (raw && typeof raw === 'object') {
          setConfig({ ...DEFAULTS, ...raw, availability_windows: raw.availability_windows ?? [] });
        }
        setLoaded(true);
      });
  }, [user, attempt, setLoadFailed]);

  const persist = async (next: QuietMode) => {
    setConfig(next);
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ therapist_quiet_mode: next as any })
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: t('quietModeCard.saveError'), description: error.message, variant: 'destructive' });
    }
  };

  const toggle = (key: keyof Omit<QuietMode, 'availability_windows'>) =>
    persist({ ...config, [key]: !config[key] });

  const addWindow = () =>
    persist({
      ...config,
      availability_windows: [...config.availability_windows, { day: 1, start: '09:00', end: '17:00' }],
    });

  const updateWindow = (idx: number, patch: Partial<Window>) => {
    const next = [...config.availability_windows];
    next[idx] = { ...next[idx], ...patch };
    persist({ ...config, availability_windows: next });
  };

  const removeWindow = (idx: number) =>
    persist({
      ...config,
      availability_windows: config.availability_windows.filter((_, i) => i !== idx),
    });

  if (loadFailed) return <LoadFailed onRetry={retry} />;

  if (!loaded) {
    return (
      <Card>
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">{t('quietModeCard.loading')}</p>
        </CardContent>
      </Card>
    );
  }

  const row = 'flex items-center justify-between gap-4 border-t border-border px-4 py-3.5 first:border-t-0';
  const sw = (id: string, label: string, desc: string, checked: boolean, onChange: () => void) => (
    <div className={row}>
      <div>
        <Label htmlFor={id} className="text-[15px] font-semibold">{label}</Label>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">{desc}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );

  return (
    <div className="overflow-hidden rounded-[20px] border border-card-border bg-card">
      {sw('quiet-suppress-all', t('quietModeCard.suppressShort', 'Pause all notifications'), t('quietModeCard.suppressDescShort', 'No push or email. Signals show when you open Theralink.'), config.suppress_all_notifications, () => toggle('suppress_all_notifications'))}
      {sw('quiet-risk-override', t('quietModeCard.safetyShort', 'Safety flags always reach me'), t('quietModeCard.safetyDescShort', 'Recommended.'), config.risk_flag_override, () => toggle('risk_flag_override'))}

      <div className="border-t border-border px-4 py-3.5">
        <p className="text-[15px] font-semibold text-foreground">{t('quietModeCard.windowsLabel')}</p>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">{t('quietModeCard.windowsDesc')}</p>
        {config.availability_windows.length > 0 && (
          <div className="mt-3 space-y-2">
            {config.availability_windows.map((w, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <Select value={String(w.day)} onValueChange={(v) => updateWindow(i, { day: Number(v) })}>
                  <SelectTrigger className="h-10 w-[92px] rounded-[12px]" aria-label={t('quietModeCard.dayOfWeekAria')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d, di) => (
                      <SelectItem key={di} value={String(di)}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input type="time" value={w.start} onChange={(e) => updateWindow(i, { start: e.target.value })} aria-label={t('quietModeCard.startTimeAria')} className="h-10 w-[104px] rounded-[12px]" />
                <span className="text-xs text-muted-foreground">{t('quietModeCard.to')}</span>
                <Input type="time" value={w.end} onChange={(e) => updateWindow(i, { end: e.target.value })} aria-label={t('quietModeCard.endTimeAria')} className="h-10 w-[104px] rounded-[12px]" />
                <Button size="sm" variant="ghost" className="h-10 w-10 p-0" onClick={() => removeWindow(i)} aria-label={t('quietModeCard.removeWindow')}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
      <button type="button" onClick={addWindow} className="flex w-full items-center gap-1.5 border-t border-border px-4 py-3 text-left text-[14px] font-semibold text-forest hover:bg-muted/40">
        <Plus className="h-4 w-4" aria-hidden="true" /> {t('quietModeCard.addWindow', 'Add availability window')}
      </button>
      <p className="border-t border-border px-4 py-2.5 text-[11.5px] text-muted-foreground" aria-live="polite">
        {saving ? t('quietModeCard.saving') : t('quietModeCard.savesInstantly', 'These save straight away.')}
      </p>
    </div>
  );
}
