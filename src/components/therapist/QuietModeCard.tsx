import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Plus, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Window {
  day: number; // 0=Sun..6=Sat
  start: string; // "HH:MM"
  end: string;
}

interface QuietMode {
  suppress_all_notifications: boolean;
  session_prep_only: boolean;
  risk_flag_override: boolean;
  availability_windows: Window[];
}

const DEFAULTS: QuietMode = {
  suppress_all_notifications: true,
  session_prep_only: false,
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

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('therapist_quiet_mode')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        const raw = (data as any)?.therapist_quiet_mode;
        if (raw && typeof raw === 'object') {
          setConfig({ ...DEFAULTS, ...raw, availability_windows: raw.availability_windows ?? [] });
        }
        setLoaded(true);
      });
  }, [user]);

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

  if (!loaded) {
    return (
      <Card>
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">{t('quietModeCard.loading')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
    <CardContent className="p-5 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" /> {t('quietModeCard.title')}
          {saving && <span className="text-[11px] text-muted-foreground font-normal">{t('quietModeCard.saving')}</span>}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {t('quietModeCard.description')}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="pr-4">
          <Label htmlFor="quiet-suppress-all" className="text-sm">{t('quietModeCard.suppressLabel')}</Label>
          <p className="text-xs text-muted-foreground">{t('quietModeCard.suppressDesc')}</p>
        </div>
        <Switch
          id="quiet-suppress-all"
          checked={config.suppress_all_notifications}
          onCheckedChange={() => toggle('suppress_all_notifications')}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="pr-4">
          <Label htmlFor="quiet-prep-only" className="text-sm">{t('quietModeCard.prepOnlyLabel')}</Label>
          <p className="text-xs text-muted-foreground">{t('quietModeCard.prepOnlyDesc')}</p>
        </div>
        <Switch
          id="quiet-prep-only"
          checked={config.session_prep_only}
          onCheckedChange={() => toggle('session_prep_only')}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="pr-4">
          <Label htmlFor="quiet-risk-override" className="text-sm">{t('quietModeCard.safetyLabel')}</Label>
          <p className="text-xs text-muted-foreground">{t('quietModeCard.safetyDesc')}</p>
        </div>
        <Switch
          id="quiet-risk-override"
          checked={config.risk_flag_override}
          onCheckedChange={() => toggle('risk_flag_override')}
        />
      </div>

      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">{t('quietModeCard.windowsLabel')}</Label>
            <p className="text-xs text-muted-foreground">{t('quietModeCard.windowsDesc')}</p>
          </div>
          <Button size="sm" variant="outline" onClick={addWindow}>
            <Plus className="h-3.5 w-3.5 mr-1" /> {t('quietModeCard.add')}
          </Button>
        </div>

        {config.availability_windows.length === 0 ? (
          <p className="text-[11px] text-muted-foreground italic">
            {t('quietModeCard.noWindows')}
          </p>
        ) : (
          <div className="space-y-2">
            {config.availability_windows.map((w, i) => (
              <div key={i} className="flex items-center gap-2">
                <Select value={String(w.day)} onValueChange={(v) => updateWindow(i, { day: Number(v) })}>
                  <SelectTrigger className="w-[100px] h-9" aria-label={t('quietModeCard.dayOfWeekAria')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d, di) => (
                      <SelectItem key={di} value={String(di)}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="time"
                  value={w.start}
                  onChange={(e) => updateWindow(i, { start: e.target.value })}
                  aria-label={t('quietModeCard.startTimeAria')}
                  className="w-[120px] h-9"
                />
                <span className="text-xs text-muted-foreground">{t('quietModeCard.to')}</span>
                <Input
                  type="time"
                  value={w.end}
                  onChange={(e) => updateWindow(i, { end: e.target.value })}
                  aria-label={t('quietModeCard.endTimeAria')}
                  className="w-[120px] h-9"
                />
                <Button size="sm" variant="ghost" onClick={() => removeWindow(i)} aria-label={t('quietModeCard.removeWindow')}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </CardContent>
    </Card>
  );
}
