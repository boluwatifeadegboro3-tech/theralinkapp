import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LIBRARY_EXERCISES } from '@/config/exerciseLibrary';
import { useReading } from '@/hooks/useReading';
import { useToast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';
import { shareWithClients } from '@/lib/shareWithClient';
import { resolveToolkitToolRoute } from '@/lib/toolkitTools';

/** One exercise the brief suggests, sent with a single tap. Without someone to send it to (the example client) only its name shows. */
export default function SendExercise({ id, to }: { id: string; to?: { therapistId: string; clientId: string; name: string } }) {
  const say = useSay();
  const { read } = useReading();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [state, setState] = useState<'ready' | 'sending' | 'sent'>('ready');
  const exercise = LIBRARY_EXERCISES[id];
  const route = resolveToolkitToolRoute(id);
  if (!exercise || !route) return null;
  const title = read(exercise.title);

  const send = async () => {
    if (!to || state !== 'ready') return;
    setState('sending');
    const { sent } = await shareWithClients(to.therapistId, {
      clientIds: [to.clientId], type: 'skill', suggestionType: 'skill', itemId: id, title: exercise.title, target: route,
      instructions: t('practiceSuggestions.instructions', 'Try this before our next session. A few minutes is enough.'),
      dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
    });
    setState(sent > 0 ? 'sent' : 'ready');
    toast(sent > 0
      ? { title: t('practiceSuggestions.sentToast', { name: to.name, defaultValue: 'Sent to {{name}}' }) }
      : { title: t('practiceSuggestions.failed', 'That could not be sent. Please try again.'), variant: 'destructive' });
  };

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
      <p className="min-w-0 flex-1 basis-52 text-[16px] leading-snug text-foreground"><span className="text-muted-foreground">{say('You could send')}:</span> <span className="font-semibold">{title}</span></p>
      {to && (
        <Button variant="outline" className="h-12 rounded-full px-6" disabled={state !== 'ready'} onClick={() => void send()}
          aria-label={state === 'sent' ? t('practiceSuggestions.sentLabel', { title, defaultValue: '{{title}} sent' }) : t('practiceSuggestions.sendLabel', { title, defaultValue: 'Send {{title}}' })}>
          {state === 'sent' ? t('practiceSuggestions.sent', 'Sent') : t('practiceSuggestions.send', 'Send')}
        </Button>
      )}
    </div>
  );
}
