import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import type { CheckIn, Client } from './types';

const MAX_LEN = 240;

/**
 * Short between-session nudge from therapist to client.
 * When a client logs a high-intensity signal we pre-fill a suggested
 * message, but nothing is ever sent without the therapist confirming.
 */
export function ClientNudgeCard({ client, checkIns }: { client: Client; checkIns: CheckIn[] }) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [sending, setSending] = useState(false);

  const trigger = useMemo(() => {
    const latest = checkIns[0];
    if (!latest) return null;
    const highStress = (latest.stress_int ?? 0) >= 8;
    const lowMood = (latest.mood_int ?? 10) <= 3;
    if (!highStress && !lowMood) return null;
    return highStress
      ? t('clientNudgeCard.stressTrigger', { value: latest.stress_int })
      : t('clientNudgeCard.moodTrigger', { value: latest.mood_int });
  }, [checkIns, t]);

  const suggested = trigger
    ? t('clientNudgeCard.suggestedMessage', { trigger })
    : '';

  const [text, setText] = useState(suggested);
  const [dirty, setDirty] = useState(false);
  const value = dirty ? text : suggested;

  const therapistClientId = client.therapistClientId || client.id;
  const canSend = !client.is_external && !!client.client_user_id && value.trim().length > 0;

  const send = async () => {
    if (!user || !canSend) return;
    setSending(true);
    const { error } = await supabase.from('therapist_client_messages').insert({
      therapist_client_id: therapistClientId,
      sender_id: user.id,
      content: value.trim().slice(0, MAX_LEN),
      kind: 'nudge',
    } as any);
    setSending(false);
    if (error) {
      toast({ title: t('clientNudgeCard.sendError'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: t('clientNudgeCard.sentTitle'), description: t('clientNudgeCard.sentDesc') });
    setText('');
    setDirty(true);
  };

  if (client.is_external) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <TheralinkMark className="h-4 w-4 text-primary" />
          {t('clientNudgeCard.title')}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {trigger
            ? t('clientNudgeCard.triggerSuggested', { trigger })
            : t('clientNudgeCard.defaultHint')}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={value}
          maxLength={MAX_LEN}
          rows={3}
          placeholder={t('clientNudgeCard.placeholder')}
          onChange={(e) => {
            setDirty(true);
            setText(e.target.value);
          }}
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {value.length}/{MAX_LEN}
          </span>
          <Button size="sm" onClick={send} disabled={!canSend || sending}>
            <Send className="h-3.5 w-3.5 mr-1.5" />
            {sending ? t('clientNudgeCard.sending') : t('clientNudgeCard.sendNudge')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
