import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { buildWeekSnapshot, prettyToolName } from '@/lib/weekSnapshot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { addSessionTopic, SESSION_TOPICS_CHANGED, SESSION_TOPIC_MAX } from '@/lib/sessionTopics';

const dayName = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'long' });

/** "Before your next session": the client's own week, built only from what they logged. */
export function WeekSnapshotCard() {
  const { user } = useAuth();
  const { hasTherapist } = useLinkedTherapist();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [saving, setSaving] = useState(false);
  const key = ['week-snapshot', user?.id];

  const { data } = useQuery({
    queryKey: key,
    enabled: !!user && hasTherapist,
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 864e5).toISOString();
      const [c, t] = await Promise.all([
        supabase.from('check_ins').select('created_at, mood_int, mood_words').eq('user_id', user!.id).gte('created_at', since).order('created_at'),
        supabase.from('user_tool_entries').select('id, tool_type, completed_at, created_at, entry_data').eq('user_id', user!.id).gte('created_at', since).is('dismissed_at', null).order('created_at', { ascending: false }),
      ]);
      return { checkIns: c.data ?? [], tools: t.data ?? [] };
    },
  });
  useEffect(() => {
    const refresh = () => qc.invalidateQueries({ queryKey: ['week-snapshot', user?.id] });
    window.addEventListener(SESSION_TOPICS_CHANGED, refresh);
    return () => window.removeEventListener(SESSION_TOPICS_CHANGED, refresh);
  }, [qc, user?.id]);
  if (!user || !hasTherapist) return null;
  const snap = buildWeekSnapshot(data?.checkIns ?? [], data?.tools ?? []);
  const topics = (data?.tools ?? []).filter((t) => t.tool_type === 'session_topic');

  const add = async () => {
    if (!topic.trim()) return;
    setSaving(true);
    const ok = await addSessionTopic(user.id, topic, 'manual');
    setSaving(false);
    if (!ok) { toast({ title: "Couldn't save that", description: 'Please try again.', variant: 'destructive' }); return; }
    setTopic('');
    qc.invalidateQueries({ queryKey: key });
  };
  const remove = async (id: string) => {
    await supabase.from('user_tool_entries').update({ dismissed_at: new Date().toISOString() }).eq('id', id).eq('user_id', user.id);
    qc.invalidateQueries({ queryKey: key });
  };

  return (
    <section aria-labelledby="week-snapshot-title" className="rounded-2xl border border-border bg-card p-5">
      <h2 id="week-snapshot-title" className="text-lg font-semibold text-foreground">Before your next session</h2>
      <p className="text-sm text-muted-foreground">Your last 7 days, from what you logged.</p>
      {snap.checkInCount === 0 && snap.topTools.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nothing logged this week yet. Check-ins and exercises will show here.</p>
      ) : (
        <ul className="mt-3 space-y-1.5 text-sm text-foreground">
          <li>{snap.checkInCount} check-in{snap.checkInCount === 1 ? '' : 's'}</li>
          {snap.lowest?.created_at && <li>Hardest day: {dayName(snap.lowest.created_at)} (mood {snap.lowest.mood_int}/10)</li>}
          {snap.highest?.created_at && <li>Best day: {dayName(snap.highest.created_at)} (mood {snap.highest.mood_int}/10)</li>}
          {snap.topTools.length > 0 && <li>You used: {snap.topTools.map((t) => `${prettyToolName(t.type)} (${t.count})`).join(', ')}</li>}
        </ul>
      )}
      <div className="mt-4">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground"><Bookmark className="h-4 w-4" aria-hidden="true" /> To bring up</h3>
        {topics.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {topics.map((t) => (
              <li key={t.id} className="flex items-start justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                <span>{String((t.entry_data as { text?: string })?.text ?? '')}</span>
                <button type="button" onClick={() => remove(t.id)} aria-label="Remove this topic" className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <label htmlFor="session-topic" className="sr-only">Something to bring to your next session</label>
          <Input id="session-topic" value={topic} maxLength={SESSION_TOPIC_MAX} onChange={(e) => setTopic(e.target.value)} placeholder="Something you don't want to forget" />
          <Button type="submit" disabled={saving || !topic.trim()}>Add</Button>
        </form>
        <p className="mt-1.5 text-xs text-muted-foreground">Your therapist can see these.</p>
      </div>
    </section>
  );
}
