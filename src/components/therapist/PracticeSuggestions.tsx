import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { buildCatalog } from '@/lib/smartSearch';
import { shareWithClients } from '@/lib/shareWithClient';
import { suggestPractices, suggestionAssignment } from '@/lib/practiceSuggestions';

interface Props {
  therapistId: string;
  clientId: string;
  clientName?: string;
  /** The note just saved. */
  note: string;
  onDone: () => void;
}

/** Due date a week from now, as YYYY-MM-DD. */
function dueInAWeek(): string {
  return new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
}

/** Shown once after a session note is saved: up to three practices that fit it, each sent with one tap. */
export function PracticeSuggestions({ therapistId, clientId, clientName, note, onDone }: Props) {
  const { t } = useTranslation('therapist');
  const { t: tTools } = useTranslation('tools');
  const { toast } = useToast();
  const catalog = useMemo(() => buildCatalog(tTools('allToolsHub.sections', { returnObjects: true })), [tTools]);
  const suggestions = useMemo(() => suggestPractices(note, catalog), [note, catalog]);
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState<string | null>(null);

  if (suggestions.length === 0) return null;

  const send = async (key: string) => {
    const s = suggestions.find((x) => x.item.key === key);
    if (!s) return;
    setSending(key);
    const due = dueInAWeek();
    const instructions = t('practiceSuggestions.instructions', 'Try this before our next session. A few minutes is enough.');
    const { sent: ok } = await shareWithClients(therapistId, suggestionAssignment(s, clientId, instructions, due));
    setSending(null);
    if (ok > 0) {
      setSent((prev) => new Set(prev).add(key));
      toast({ title: t('practiceSuggestions.sentToast', { name: clientName || t('practiceSuggestions.yourClient', 'your client'), defaultValue: 'Sent to {{name}}' }) });
    } else {
      toast({ title: t('practiceSuggestions.failed', 'That could not be sent. Please try again.'), variant: 'destructive' });
    }
  };

  const kindLabel = (kind: string) => (kind === 'moment' ? t('practiceSuggestions.moment', 'Moment') : t('practiceSuggestions.exercise', 'Exercise'));

  return (
    <section aria-labelledby="practice-suggestions-title" className="rounded-[22px] border border-card-border bg-card p-5 sm:p-6">
      <h3 id="practice-suggestions-title" className="text-[15.5px] font-semibold text-foreground">{t('practiceSuggestions.title', 'Something for between sessions?')}</h3>
      <p className="mt-1 text-[13.5px] text-muted-foreground">{t('practiceSuggestions.body', 'Matched to what you just wrote. Nothing is sent until you choose.')}</p>
      <ul className="mt-4 space-y-2.5">
        {suggestions.map((s) => {
          const done = sent.has(s.item.key);
          return (
            <li key={s.item.key} className="flex items-center justify-between gap-3 rounded-[16px] border border-card-border p-3.5">
              <div className="min-w-0">
                <p className="text-[14.5px] font-semibold text-foreground">{s.item.title}</p>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {kindLabel(s.item.kind)}{s.matched ? ` · ${t('practiceSuggestions.fits', { words: s.matched, defaultValue: 'fits "{{words}}"' })}` : ''}
                </p>
              </div>
              <Button
                size="sm"
                variant={done ? 'outline' : 'default'}
                className="h-10 shrink-0 rounded-full px-4"
                disabled={done || sending !== null}
                onClick={() => void send(s.item.key)}
                aria-label={done ? t('practiceSuggestions.sentLabel', { title: s.item.title, defaultValue: '{{title}} sent' }) : t('practiceSuggestions.sendLabel', { title: s.item.title, defaultValue: 'Send {{title}}' })}
              >
                {done ? <><Check className="mr-1 h-4 w-4" aria-hidden="true" />{t('practiceSuggestions.sent', 'Sent')}</> : t('practiceSuggestions.send', 'Send')}
              </Button>
            </li>
          );
        })}
      </ul>
      <Button variant="ghost" className="mt-3 h-10 w-full rounded-full" onClick={onDone}>
        {sent.size > 0 ? t('practiceSuggestions.done', 'Done') : t('practiceSuggestions.notNow', 'Not now')}
      </Button>
    </section>
  );
}
