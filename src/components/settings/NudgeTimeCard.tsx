import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const OPTION_VALUES = ['morning', 'lunchtime', 'evening', 'off'] as const;

export function NudgeTimeCard() {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const { toast } = useToast();
  const [value, setValue] = useState<string>('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('preferred_nudge_time' as any)
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        setValue((data as any)?.preferred_nudge_time ?? '');
        setLoaded(true);
      });
  }, [user]);

  const handleChange = async (next: string) => {
    setValue(next);
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ preferred_nudge_time: next } as any)
      .eq('id', user.id);
    if (error) toast({ title: t('nudgeTimeCard.toasts.saveFailedTitle'), description: error.message, variant: 'destructive' });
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
        <Label className="text-sm mb-2 block">{t('nudgeTimeCard.sendLabel')}</Label>
        <Select value={value} onValueChange={handleChange} disabled={!loaded}>
          <SelectTrigger>
            <SelectValue placeholder={t('nudgeTimeCard.placeholder')} />
          </SelectTrigger>
          <SelectContent>
            {OPTION_VALUES.map((v) => (
              <SelectItem key={v} value={v}>{t(`nudgeTimeCard.options.${v}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );
}
