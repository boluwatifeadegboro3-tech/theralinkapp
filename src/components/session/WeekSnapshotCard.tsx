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
export function WeekSnapshotCard({ connectionId }: { connectionId?: string } = {}) {
  const { user } = useAuth();
  const linked = useLinkedTherapist();
  const therapistClientId = connectionId ?? linked.therapistClientId;
  const hasTherapist = Boolean(connectionId) || linked.hasTherapist;
  const qc = useQueryClient();
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [saving, setSaving] = useState(false);
  const key = ['week-snapshot', user?.id, therapistClientId];

  const { data } = useQuery({
    queryKey: key,
    enabled: !!user && hasTherapist,
    queryFn: async () => {
      if (!user) return { checkIns: [], tools: [], agenda: [] };
      // eslint-disable-next-line react-hooks/purity -- runs inside the query fetch, not during render; the 7-day window should follow the wall clock
      const since = new Date(Date.now() - 7 * 864e5).toISOString();
      const [c, t, a] = await Promise.all([
        supabase.from('check_ins').select('created_at, mood_int, mood_words').eq('user_id', user.id).gte('created_at', since).order('created_at'),
        supabase.from('user_tool_entries').select('id, tool_type, completed_at, created_at, entry_data').eq('user_id', user.id).gte('created_at', since).is('dismissed_at', null).order('created_at', { ascending: false }),
        therapistClientId ? supabase.from('session_agenda_items').select('id,text,created_at,author_user_id').eq('therapist_client_id', therapistClientId).eq('discussed', false).order('created_at') : Promise.resolve({ data: [] }),
      ]);
      return { checkIns: c.data ?? [], tools: t.data ?? [], agenda: a.data ?? [] };
    },
  });
  useEffect(() => {
    const refresh = () => qc.invalidateQueries({ queryKey: ['week-snapshot', user?.id] });
    window.addEventListener(SESSION_TOPICS_CHANGED, refresh);
    return () => window.removeEventListener(SESSION_TOPICS_CHANGED, refresh);
  }, [qc, user?.id]);
  if (!user || !hasTherapist) return null;
  const snap = buildWeekSnapshot(data?.checkIns ?? [], data?.tools ?? []);
  const topics = [
    ...(data?.tools ?? []).filter(t => t.tool_type === 'session_topic').map(t => ({ id: t.id, text: String((t.entry_data as { text?: string })?.text ?? ''), legacy: true, own: true })),
    ...(data?.agenda ?? []).map(t => ({ id: t.id, text: t.text, legacy: false, own: t.author_user_id === user.id })),
  ];

  const add = async () => {
    if (!topic.trim()) return;
    setSaving(true);
    const ok = await addSessionTopic(user.id, topic, 'manual');
    setSaving(false);
    if (!ok) { toast({ title: "Couldn't save that", description: 'Please try again.', variant: 'destructive' }); return; }
    setTopic('');
    qc.invalidateQueries({ queryKey: key });
  };
  const remove = async (id: string, legacy: boolean) => {
    const { error } = legacy
      ? await supabase.from('user_tool_entries').update({ dismissed_at: new Date().toISOString() }).eq('id', id).eq('user_id', user.id)
      : await supabase.from('session_agenda_items').delete().eq('id', id).eq('author_user_id', user.id);
    if (error) { toast({ title: "Couldn't remove that", description: 'Please try again.', variant: 'destructive' }); return; }
    qc.invalidateQueries({ queryKey: key });
  };

  const empty = snap.checkInCount === 0 && snap.topTools.length === 0;
  const stat = (label: string, value: string) => (
    <div className="rounded-xl bg-muted/60 px-3 py-2.5">
      <dt className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );

  return (
    <section aria-labelledby="week-snapshot-title" className="rounded-2xl border border-border bg-card p-5">
      <header>
        <h2 id="week-snapshot-title" className="text-lg font-semibold text-foreground">Before your next session</h2>
        <p className="text-sm text-muted-foreground">Your last 7 days, only from what you logged.</p>
      </header>

      <div className="mt-4">
        <h3 className="text-sm font-semibold text-foreground">This week at a glance</h3>
        {empty ? (
          <p className="mt-2 text-sm text-muted-foreground">Nothing logged this week yet. Check-ins and exercises will show here.</p>
        ) : (
          <dl className="mt-2 grid grid-cols-2 gap-2">
            {stat('Check-ins', String(snap.checkInCount))}
            {snap.lowest?.created_at && stat('Hardest day', `${dayName(snap.lowest.created_at)} · ${snap.lowest.mood_int}/10`)}
            {snap.highest?.created_at && stat('Best day', `${dayName(snap.highest.created_at)} · ${snap.highest.mood_int}/10`)}
            {snap.topTools.length > 0 && (
              <div className="col-span-2 rounded-xl bg-muted/60 px-3 py-2.5">
                <dt className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">What you used</dt>
                <dd className="mt-0.5 text-sm text-foreground">{snap.topTools.map((t) => `${prettyToolName(t.type)} (${t.count})`).join(', ')}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground"><Bookmark className="h-4 w-4" aria-hidden="true" /> What you'd like to bring</h3>
        {topics.length > 0 ? (
          <ul className="mt-2 space-y-1.5">
            {topics.map((t) => (
              <li key={t.id} className="flex items-start justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="min-w-0 break-words">{t.text}</span>
                {t.own && <Button type="button" variant="ghost" size="icon" onClick={() => remove(t.id, t.legacy)} aria-label="Remove this topic" className="h-8 w-8 shrink-0"><X className="h-4 w-4" /></Button>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">Nothing saved yet.</p>
        )}
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void add(); }}>
          <label htmlFor="session-topic" className="sr-only">Something to bring to your next session</label>
          <Input id="session-topic" enterKeyHint="done" value={topic} maxLength={SESSION_TOPIC_MAX} onChange={(e) => setTopic(e.target.value)} placeholder="Something you don't want to forget" />
          <Button type="submit" disabled={saving || !topic.trim()}>{saving ? 'Adding…' : 'Add'}</Button>
        </form>
        <p className="mt-1.5 text-xs text-muted-foreground">Your therapist can see these.</p>
      </div>
    </section>
  );
}
