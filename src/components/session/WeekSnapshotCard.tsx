import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, ChevronRight, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { buildWeekSnapshot, prettyToolName } from '@/lib/weekSnapshot';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { SESSION_TOPICS_CHANGED } from '@/lib/sessionTopics';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

/** "Your week": the client's own last 7 days, built only from what they logged, plus a link to session topics. */
export function WeekSnapshotCard({ connectionId, onOpenTopics }: { connectionId?: string; onOpenTopics?: () => void } = {}) {
  const say = useSay();
  const { user } = useAuth();
  const linked = useLinkedTherapist();
  const therapistClientId = connectionId ?? linked.therapistClientId;
  const hasTherapist = Boolean(connectionId) || linked.hasTherapist;
  const qc = useQueryClient();
  const { toast } = useToast();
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

  const remove = async (id: string, legacy: boolean) => {
    const { error } = legacy
      ? await supabase.from('user_tool_entries').update({ dismissed_at: new Date().toISOString() }).eq('id', id).eq('user_id', user.id)
      : await supabase.from('session_agenda_items').delete().eq('id', id).eq('author_user_id', user.id);
    if (error) { toast({ title: say("Couldn't remove that"), description: say('Please try again.'), variant: 'destructive' }); return; }
    qc.invalidateQueries({ queryKey: key });
  };

  const legacyTopics = topics.filter((t) => t.legacy);
  const stat = (label: string, value: string, sub?: string) => (
    <div className="min-w-0 px-2 text-center">
      <dd className="text-xl font-semibold tabular-nums text-foreground">{value}</dd>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      {sub && <dd className="truncate text-[11px] text-muted-foreground">{sub}</dd>}
    </div>
  );
  const shortDay = (iso: string) => new Date(iso).toLocaleDateString(dateLanguage(), { weekday: 'short' });

  return (
    <div className="space-y-3">
      <section aria-labelledby="week-snapshot-title">
        <h2 id="week-snapshot-title" className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{say('Your week')}</h2>
        <dl className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card py-3">
          {stat('Check-ins', String(snap.checkInCount))}
          {stat('Best day', snap.highest?.created_at ? shortDay(snap.highest.created_at) : '–', snap.highest ? say('Mood {{mood_int}}', { mood_int: snap.highest.mood_int }) : undefined)}
          {stat('Hardest day', snap.lowest?.created_at ? shortDay(snap.lowest.created_at) : '–', snap.lowest ? say('Mood {{mood_int}}', { mood_int: snap.lowest.mood_int }) : undefined)}
        </dl>
        {snap.topTools.length > 0 && (
          <p className="mt-2 px-1 text-xs text-muted-foreground">{say('Used: {{tools}}', { tools: snap.topTools.map((t) => `${prettyToolName(t.type)} (${t.count})`).join(', ') })}</p>
        )}
      </section>

      {onOpenTopics && (
        <button type="button" onClick={onOpenTopics} className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 text-left">
          <Bookmark className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="flex-1 text-[15px] font-medium text-foreground">{say('Topics for next session')}</span>
          <span className="text-sm text-muted-foreground">{topics.length}</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </button>
      )}
      {legacyTopics.length > 0 && (
        <ul className="space-y-1.5">
          {legacyTopics.map((t) => (
            <li key={t.id} className="flex items-start justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
              <span className="min-w-0 break-words">{t.text}</span>
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(t.id, t.legacy)} aria-label={say('Remove this topic')} className="h-8 w-8 shrink-0"><X className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
