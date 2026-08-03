import { useMemo, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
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
  const { user } = useAuth();
  const { toast } = useToast();
  const [sending, setSending] = useState(false);

  const trigger = useMemo(() => {
    const latest = checkIns[0];
    if (!latest) return null;
    const highStress = (latest.stress_int ?? 0) >= 8;
    const lowMood = (latest.mood_int ?? 10) <= 3;
    if (!highStress && !lowMood) return null;
    return highStress ? `stress at ${latest.stress_int}/10` : `mood at ${latest.mood_int}/10`;
  }, [checkIns]);

  const suggested = trigger
    ? `I saw your last check in (${trigger}). Nothing you need to do right now — we'll look at it together in our next session.`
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
      toast({ title: 'Could not send', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Nudge sent', description: 'It appears calmly on their home screen.' });
    setText('');
    setDirty(true);
  };

  if (client.is_external) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          Send a nudge
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {trigger
            ? `Suggested because their last check in showed ${trigger}. Nothing sends until you press send.`
            : 'A short between-session note. It shows as a calm card on their home screen, not an alert.'}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={value}
          maxLength={MAX_LEN}
          rows={3}
          placeholder="I saw this, we'll talk about it in our next session."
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
            {sending ? 'Sending…' : 'Send nudge'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
