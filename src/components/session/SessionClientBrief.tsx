import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { parseSessionTopic } from '@/lib/sessionTopics';
import { clientPagePath } from '@/lib/clientPagePath';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoadFailed } from '@/components/common/LoadFailed';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { OpenSafetyFlags } from '@/components/therapist/OpenSafetyFlags';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useSay } from '@/i18n/plain';

interface Props { clientUserId: string; clientName: string; connectionId: string }
interface Topic { id: string; text: string }
interface Practice { id: string; title: string; status: string }

const box = 'rounded-[24px] border border-card-border bg-card px-5 py-5';
const heading = 'font-sans text-[16px] font-semibold text-foreground';

/**
 * What a therapist needs beside a call: open safety flags, the topics waiting,
 * the practices they sent and a place to write. A part with nothing in it is
 * left out; everything else is one link away on the client's own page.
 */
export function SessionClientBrief({ clientUserId, clientName, connectionId }: Props) {
  const say = useSay();
  const { user } = useAuth();
  const { t } = useTranslation('communication');
  const { toast } = useToast();
  const therapistId = user?.id;
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [practices, setPractices] = useState<Practice[]>([]);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const guard = useUnsavedChangesGuard(note.trim().length > 0);

  useEffect(() => {
    if (!therapistId) return;
    let live = true;
    void Promise.all([
      supabase.from('session_agenda_items').select('id, text')
        .eq('therapist_client_id', connectionId).eq('discussed', false).order('created_at', { ascending: true }),
      supabase.from('therapist_assignments').select('id, title, status')
        .eq('therapist_id', therapistId).eq('client_id', clientUserId)
        .order('created_at', { ascending: false }).limit(5),
    ]).then(([topicRows, practiceRows]) => {
      if (!live) return;
      setFailed(!!topicRows.error || !!practiceRows.error);
      setTopics((topicRows.data as Topic[] | null) ?? []);
      setPractices((practiceRows.data as Practice[] | null) ?? []);
      setLoading(false);
    });
    return () => { live = false; };
  }, [therapistId, clientUserId, connectionId, attempt, setFailed]);

  const saveNote = async () => {
    if (!therapistId || !note.trim()) return;
    setSavingNote(true);
    const { error } = await supabase.from('therapist_quick_notes').insert({
      therapist_id: therapistId,
      client_id: clientUserId,
      note_type: 'session',
      session_date: new Date().toISOString().slice(0, 10),
      note_content: note.trim(),
    });
    setSavingNote(false);
    if (error) {
      toast({ title: t('sessionRoom.noteFailed', 'Could not save the note'), variant: 'destructive' });
      return;
    }
    setNote('');
    toast({ title: t('sessionRoom.noteSaved', 'Note saved to {{name}}’s record', { name: clientName }) });
  };

  return (
    <div className="space-y-4">
      <OpenSafetyFlags clientUserId={clientUserId} />
      {failed ? <LoadFailed onRetry={retry} /> : loading ? <div aria-busy="true"><Skeleton className="h-28 w-full rounded-[24px]" /></div> : (
        <>
          {topics.length > 0 && (
            <section aria-labelledby="session-topics" className={box}>
              <h2 id="session-topics" className={heading}>{t('sessionRoom.topics', 'Topics to talk about')}</h2>
              <ul className="mt-3 space-y-3 text-[16px] text-foreground">
                {topics.map((topic) => <li key={topic.id} className="break-words">{parseSessionTopic(topic.text).title}</li>)}
              </ul>
            </section>
          )}
          {practices.length > 0 && (
            <section aria-labelledby="session-practices" className={box}>
              <h2 id="session-practices" className={heading}>{say('Practices you sent')}</h2>
              <ul className="mt-3 space-y-3 text-[16px]">
                {practices.map((p) => (
                  <li key={p.id} className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 break-words text-foreground">{p.title}</span>
                    <span className="shrink-0 text-[15px] text-muted-foreground">{t(`sessionRoom.status.${p.status}`, p.status.replace(/_/g, ' '))}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <section aria-labelledby="session-note" className={box}>
        <h2 id="session-note" className={heading}>{t('sessionRoom.quickNote', 'Quick note')}</h2>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 2000))}
          rows={3}
          className="mt-3 rounded-2xl text-[16px]"
          placeholder={say('Write something down while you talk')}
          aria-labelledby="session-note"
        />
        {/* Shown once there is something to save. */}
        {note.trim() && (
          <Button className="mt-3 h-12 w-full rounded-full" onClick={saveNote} disabled={savingNote}>
            {savingNote ? t('sessionRoom.saving', 'Saving…') : t('sessionRoom.saveNote', 'Save note')}
          </Button>
        )}
      </section>

      <Link to={clientPagePath(clientUserId)} className="flex min-h-12 items-center justify-center rounded-full px-4 text-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">
        {say('Open the full page for {{name}}', { name: clientName })}
      </Link>
      <UnsavedChangesDialog guard={guard} />
    </div>
  );
}
