import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const DEFAULT_TIME = '09:00';

export function NudgeTimeCard() {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const { toast } = useToast();
  const [value, setValue] = useState<string>(DEFAULT_TIME);
  const [timezone, setTimezone] = useState<string>('');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('reminder_time, timezone')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        const raw = (data as any)?.reminder_time as string | null;
        // Postgres `time` comes back as 'HH:MM:SS' — <input type="time"> wants 'HH:MM'.
        setValue(raw ? raw.slice(0, 5) : DEFAULT_TIME);
        setTimezone((data as any)?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
        setLoaded(true);
      });
  }, [user]);

  const handleChange = async (next: string) => {
    setValue(next);
    if (!user || !next) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ reminder_time: next, reminder_time_chosen: true } as any)
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: t('nudgeTimeCard.toasts.saveFailedTitle'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('nudgeTimeCard.toasts.saved') });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          {t('nudgeTimeCard.title')}
        </CardTitle>
        <CardDescription>
          {t('nudgeTimeCard.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Label htmlFor="reminder-time" className="text-sm mb-2 block">{t('nudgeTimeCard.sendLabel')}</Label>
        <Input
          id="reminder-time"
          type="time"
          value={value}
          onChange={(e) => { const v = e.target.value; if (v && v !== value) handleChange(v); else setValue(v); }}
          disabled={!loaded}
          className="max-w-[160px]"
        />
        {timezone && (
          <p className="mt-2 text-xs text-muted-foreground">
            {t('nudgeTimeCard.helperText', { timezone })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
