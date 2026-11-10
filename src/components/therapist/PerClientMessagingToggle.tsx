import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle, MessageCircleOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Props {
  therapistClientId: string;
}

export function PerClientMessagingToggle({ therapistClientId }: Props) {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [disabled, setDisabled] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!therapistClientId) return;
    (supabase as any)
      .from('therapist_clients')
      .select('messaging_disabled')
      .eq('id', therapistClientId)
      .single()
      .then(({ data }: any) => {
        setDisabled(!!data?.messaging_disabled);
        setLoaded(true);
      });
  }, [therapistClientId]);

  const toggle = async (allow: boolean) => {
    const next = !allow; // switch shows "Allow messaging", DB stores `messaging_disabled`
    setDisabled(next);
    const { error } = await (supabase as any)
      .from('therapist_clients')
      .update({ messaging_disabled: next })
      .eq('id', therapistClientId);
    if (error) {
      setDisabled(!next);
      toast({ title: t('perClientMessagingToggle.updateError'), description: error.message, variant: 'destructive' });
    } else {
      toast({
        title: next ? t('perClientMessagingToggle.disabledTitle') : t('perClientMessagingToggle.enabledTitle'),
        description: next
          ? t('perClientMessagingToggle.disabledDesc')
          : t('perClientMessagingToggle.enabledDesc'),
      });
    }
  };

  if (!loaded) return null;
  const allow = !disabled;

  return (
    <div className="rounded-xl border border-border bg-card p-3 flex items-center justify-between gap-3">
      <div className="flex items-start gap-2">
        {allow ? (
          <MessageCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
        ) : (
          <MessageCircleOff className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        )}
        <div>
          <p className="text-sm font-medium text-foreground">{t('perClientMessagingToggle.title')}</p>
          <p className="text-xs text-muted-foreground">
            {t('perClientMessagingToggle.description')}
          </p>
        </div>
      </div>
      <Switch
        checked={allow}
        onCheckedChange={toggle}
        aria-label={t('perClientMessagingToggle.title')}
      />
    </div>
  );
}
