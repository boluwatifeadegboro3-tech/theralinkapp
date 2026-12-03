import { BrandLoader } from '@/components/BrandLoader';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, StickyNote } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { Button } from '@/components/ui/button';
import {
  buildClientSignals,
  type ClientSignal,
  type SignalAssignment,
  type SignalCheckIn,
  type SignalRiskFlag,
} from '@/lib/therapistSignals';
import type { Client } from './types';

interface TherapistInsightsViewProps {
  activeClients: Client[];
}

/**
 * Insights: what is changing with each client, worked out only from what
 * each client has shared with you (shared check-ins, homework, safety
 * flags). Nothing private and no AI insights drawn from private writing.
 */
export function TherapistInsightsView({ activeClients }: TherapistInsightsViewProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<'all' | 'high'>('all');
  const [data, setData] = useState<{ checkIns: SignalCheckIn[]; assignments: SignalAssignment[]; flags: SignalRiskFlag[] }>({ checkIns: [], assignments: [], flags: [] });

  const load = useCallback(async () => {
    const ids = activeClients.map((c) => c.client_user_id).filter(Boolean);
    if (!user || ids.length === 0) { setLoading(false); return; }
    setLoading(true);
    setFailed(false);
    const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
    const [ci, asg, rf] = await Promise.all([
      supabase.from('check_ins').select('user_id, created_at, mood_int, stress_int').in('user_id', ids).eq('is_shared_with_therapist', true).gte('created_at', since).limit(1000),
      supabase.from('therapist_assignments').select('client_id, status, due_date, completed_at').eq('therapist_id', user.id).in('client_id', ids).limit(1000),
      supabase.from('risk_flags').select('user_id').in('user_id', ids).eq('resolved', false).limit(500),
    ]);
    if (ci.error || asg.error) setFailed(true);
    setData({
      checkIns: (ci.data ?? []) as SignalCheckIn[],
      assignments: (asg.data ?? []) as SignalAssignment[],
      flags: (rf.data ?? []) as SignalRiskFlag[],
    });
    setLoading(false);
  }, [user, activeClients]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount; state is set after the awaited queries resolve
    void load();
  }, [load]);

  const groups = useMemo(() => activeClients
    .map((client) => {
      const all = buildClientSignals(client.client_user_id, data.checkIns, data.assignments, data.flags);
      return { client, signals: filter === 'high' ? all.filter((s) => s.priority === 'high') : all };
    })
    .filter((g) => g.signals.length > 0)
    .sort((a, b) => b.signals.filter((s) => s.priority === 'high').length - a.signals.filter((s) => s.priority === 'high').length),
  [activeClients, data, filter]);

  const total = groups.reduce((n, g) => n + g.signals.length, 0);

  return (
    <div className="p-4 sm:p-6 max-w-[1280px] mx-auto w-full space-y-6">
      <header>
        <h2 className="sr-only">{t('therapistInsightsView.title', 'Insights')}</h2>
        <p className="text-sm text-muted-foreground">
          {t('therapistInsightsView.subtitleShared', "What's changing with your clients over the last two weeks, from what each of them has shared with you.")}
        </p>
      </header>

      <div className="flex items-center gap-2 flex-wrap" role="group" aria-label={t('therapistInsightsView.filterAria', 'Show')}>
        {(['all', 'high'] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`min-h-9 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${filter === key ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground'}`}
          >
            {key === 'all' ? t('therapistInsightsView.filters.all', 'All') : t('therapistInsightsView.filters.high', 'Needs attention')}
          </button>
        ))}
        {!loading && (
          <span className="text-xs text-muted-foreground ml-auto">
            {t('therapistInsightsView.insightCount', { count: total, defaultValue: total === 1 ? '{{count}} signal' : '{{count}} signals' })}
          </span>
        )}
      </div>

      {loading ? (
        <div className="rounded-2xl border bg-card p-8 flex justify-center"><BrandLoader /></div>
      ) : failed ? (
        <div role="alert" className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {t('therapistInsightsView.loadFailed', "Insights couldn't load. Please try again.")}
          <div className="mt-3"><Button variant="outline" size="sm" onClick={() => void load()}>{t('therapistInsightsView.retry', 'Try again')}</Button></div>
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {t('therapistInsightsView.emptyShared', 'Nothing stands out right now. Signals appear here as your clients check in and share with you.')}
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map(({ client, signals }) => (
            <ClientGroup key={client.client_user_id} client={client} signals={signals} />
          ))}
        </div>
      )}
    </div>
  );
}

function ClientGroup({ client, signals }: { client: Client; signals: ClientSignal[] }) {
  const { t } = useTranslation('therapist');
  const name = client.profile.nickname || t('therapistInsightsView.defaultClientName', 'Client');
  return (
    <section className="rounded-2xl border bg-card" aria-label={name}>
      <header className="px-4 py-3 border-b flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-foreground">{name}</h3>
        <Link to={`/therapist/client/${client.client_user_id}`} className="inline-flex items-center text-xs font-medium text-primary hover:underline">
          {t('therapistInsightsView.openClient', 'Open client')}<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>
      <ul className="divide-y">
        {signals.map((s) => <SignalRow key={s.key} signal={s} clientUserId={client.client_user_id} />)}
      </ul>
    </section>
  );
}

const PRIORITY_DOT: Record<ClientSignal['priority'], string> = { high: 'bg-destructive', medium: 'bg-amber-500', low: 'bg-primary' };

function SignalRow({ signal, clientUserId }: { signal: ClientSignal; clientUserId: string }) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);
  const [save, saving] = useAsyncAction(async () => {
    if (!user) return;
    const { error } = await supabase.from('therapist_session_notes').insert({
      therapist_id: user.id,
      client_id: clientUserId,
      note_type: 'observation',
      note_content: `${signal.title}. ${signal.detail}`,
    } as never);
    if (error) {
      toast({ title: t('therapistInsightsView.saveNoteFailedTitle', 'Could not save note'), variant: 'destructive' });
      return;
    }
    setSaved(true);
    toast({ title: t('therapistInsightsView.filedAsNote', 'Filed as a private note') });
  });
  return (
    <li className="px-4 py-3 flex items-start gap-3">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${PRIORITY_DOT[signal.priority]}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">
          {signal.title}
          {signal.priority === 'high' && <span className="sr-only"> ({t('therapistInsightsView.filters.high', 'Needs attention')})</span>}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{signal.detail}</p>
      </div>
      <Button size="sm" variant="outline" onClick={save} disabled={saving || saved} className="h-8 text-xs shrink-0">
        <StickyNote className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
        {saved ? t('therapistInsightsView.saved', 'Saved') : t('therapistInsightsView.applyAsNote', 'Add to notes')}
      </Button>
    </li>
  );
}
