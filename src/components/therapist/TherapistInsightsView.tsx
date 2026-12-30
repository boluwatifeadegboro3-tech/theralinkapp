import { clientPagePath } from '@/lib/clientPagePath';
import { useSay } from '@/i18n/plain';
import { BrandLoader } from '@/components/BrandLoader';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, AlertTriangle, Check, ChevronRight, Clock, CloudRain, Moon, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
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
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [data, setData] = useState<{ checkIns: SignalCheckIn[]; assignments: SignalAssignment[]; flags: SignalRiskFlag[] }>({ checkIns: [], assignments: [], flags: [] });

  const load = useCallback(async () => {
    const ids = activeClients.map((c) => c.client_user_id).filter(Boolean);
    if (!user || ids.length === 0) { setLoading(false); return; }
    setLoading(true);
    setFailed(false);
    const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
    const [ci, asg, rf] = await Promise.all([
      supabase.from('therapist_shared_check_ins').select('user_id, created_at').in('user_id', ids).gte('created_at', since).limit(1000),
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

  const perClient = useMemo(() => activeClients
    .map((client) => ({ client, signals: buildClientSignals(client.client_user_id, data.checkIns, data.assignments, data.flags, undefined, say) }))
    .filter((g) => g.signals.length > 0),
  [activeClients, data]);

  const sections = useMemo(() => {
    const pick = (tone: Tone) => perClient
      .map(({ client, signals }) => ({ client, signals: signals.filter((s) => toneOf(s) === tone) }))
      .filter((g) => g.signals.length > 0)
      .sort((a, b) => b.signals.filter((s) => s.priority === 'high').length - a.signals.filter((s) => s.priority === 'high').length);
    return [
      { tone: 'attention' as const, title: t('therapistInsightsView.sectionAttention', 'Needs attention'), groups: pick('attention') },
      { tone: 'well' as const, title: t('therapistInsightsView.sectionWell', 'Going well'), groups: pick('well') },
    ];
  }, [perClient, t]);

  const countOf = (tone: Tone) => sections.find((s) => s.tone === tone)!.groups.reduce((n, g) => n + g.signals.length, 0);
  const attentionCount = countOf('attention');
  const wellCount = countOf('well');
  const total = attentionCount + wellCount;
  const shown = sections.filter((s) => (filter === 'all' || filter === s.tone) && s.groups.length > 0);
  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: t('therapistInsightsView.filters.all', 'All'), count: total },
    { key: 'attention', label: t('therapistInsightsView.filters.high', 'Needs attention'), count: attentionCount },
    { key: 'well', label: t('therapistInsightsView.filters.well', 'Going well'), count: wellCount },
  ];

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-4 px-4 pb-10 pt-4 sm:px-8">
      <h2 className="sr-only">{t('therapistInsightsView.title', 'Insights')}</h2>

      {!loading && !failed && total > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('therapistInsightsView.filterAria', 'Show')}>
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'h-9 rounded-full border px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                filter === f.key ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label} · {f.count}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center rounded-2xl border border-border bg-card p-8"><BrandLoader /></div>
      ) : failed ? (
        <div role="alert" className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {t('therapistInsightsView.loadFailed', "Insights couldn't load. Please try again.")}
          <div className="mt-3"><Button variant="outline" size="sm" className="rounded-full" onClick={() => void load()}>{t('therapistInsightsView.retry', 'Try again')}</Button></div>
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-[15px] font-semibold text-foreground">{t('therapistInsightsView.emptyShort', 'Nothing stands out right now.')}</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">{say('This page tells you when a client goes quiet, has overdue practices, has a safety flag, or finishes a practice.')}</p>
        </div>
      ) : (
        shown.map((section) => (
          <section key={section.tone} aria-labelledby={`insights-${section.tone}`} className="space-y-3">
            <h3 id={`insights-${section.tone}`} className="mt-2 px-1 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">{section.title}</h3>
            {section.groups.map(({ client, signals }) => (
              <ClientGroup key={client.client_user_id} client={client} signals={signals} />
            ))}
          </section>
        ))
      )}
    </div>
  );
}

const AVATAR_TONES = ['bg-[#B8734A]', 'bg-[#4F7A8C]', 'bg-[#6B7F4E]', 'bg-[#8A5C7A]', 'bg-[#5E6B8C]'];

function ClientGroup({ client, signals }: { client: Client; signals: ClientSignal[] }) {
  const { t } = useTranslation('therapist');
  const name = client.profile.nickname || t('therapistInsightsView.defaultClientName', 'Client');
  const tone = AVATAR_TONES[(name.charCodeAt(0) || 0) % AVATAR_TONES.length];
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card" aria-label={name}>
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white', tone)} aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
        <h4 className="flex-1 font-sans text-base font-semibold text-foreground">{name}</h4>
        <Link to={clientPagePath(client.client_user_id)} aria-label={t('therapistInsightsView.openClientAria', 'Open client {{name}}', { name })} className="inline-flex items-center text-[13px] font-semibold text-forest hover:underline">
          {t('therapistInsightsView.open', 'Open')}<ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>
      <ul className="divide-y divide-border">
        {signals.map((s) => <SignalRow key={s.key} signal={s} clientUserId={client.client_user_id} />)}
      </ul>
    </article>
  );
}

type Tone = 'attention' | 'well';
type Filter = 'all' | Tone;
const toneOf = (s: ClientSignal): Tone => (s.priority === 'low' ? 'well' : 'attention');
const SIGNAL_ICON: Record<string, typeof TrendingDown> = {
  risk: AlertTriangle, 'mood-down': TrendingDown, 'mood-up': TrendingUp, 'hard-days': CloudRain,
  stress: Activity, quiet: Moon, overdue: Clock, done: Check,
};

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
  const Icon = SIGNAL_ICON[signal.key] ?? (toneOf(signal) === 'well' ? Check : AlertTriangle);
  const well = toneOf(signal) === 'well';
  return (
    <li className="flex items-start gap-3 px-4 py-3.5">
      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]',
        well ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
          : signal.priority === 'high' ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-200'
            : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200')} aria-hidden="true">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-snug text-foreground">
          {signal.title}
          {signal.priority === 'high' && <span className="sr-only"> ({t('therapistInsightsView.filters.high', 'Needs attention')})</span>}
        </p>
        <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{signal.detail}</p>
        <button
          type="button"
          onClick={save}
          disabled={saving || saved}
          className="mt-2 inline-flex h-8 items-center gap-1 rounded-full bg-forest/10 px-3 text-[12.5px] font-semibold text-forest disabled:opacity-60"
        >
          {saved ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          {saved ? t('therapistInsightsView.saved', 'Saved') : t('therapistInsightsView.saveAsNote', 'Save as note')}
        </button>
      </div>
    </li>
  );
}
