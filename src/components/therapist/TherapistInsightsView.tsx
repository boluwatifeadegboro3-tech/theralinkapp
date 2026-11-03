import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, X, StickyNote } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { Button } from '@/components/ui/button';
import type { Client } from './types';

interface RawInsight {
  id: string;
  user_id: string;
  insight_type: string;
  insight_data: {
    title?: string;
    description?: string;
    category?: string;
    priority?: 'high' | 'medium' | 'low';
  } | null;
  confidence: number | null;
  acted_on: boolean | null;
  dismissed: boolean | null;
  created_at: string;
}

interface TherapistInsightsViewProps {
  activeClients: Client[];
}

/**
 * Thera Insights — aggregates ai_insights across a therapist's active
 * caseload, grouped by client. Each card offers a one-tap "Apply as note"
 * that files the insight into the client's therapist_session_notes.
 */
export function TherapistInsightsView({ activeClients }: TherapistInsightsViewProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [insights, setInsights] = useState<RawInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'high' | 'unread'>('all');

  const clientById = useMemo(() => {
    const map = new Map<string, Client>();
    for (const c of activeClients) map.set(c.client_user_id, c);
    return map;
  }, [activeClients]);

  const load = useCallback(async () => {
    if (!user || activeClients.length === 0) {
      setInsights([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const clientIds = activeClients.map((c) => c.client_user_id).filter(Boolean);
    const nowIso = new Date().toISOString();
    const { data } = await supabase
      .from('ai_insights')
      .select('id, user_id, insight_type, insight_data, confidence, acted_on, dismissed, created_at, expires_at')
      .in('user_id', clientIds)
      .eq('dismissed', false)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
      .order('created_at', { ascending: false })
      .limit(60);
    setInsights((data as unknown as RawInsight[]) || []);
    setLoading(false);
  }, [user, activeClients]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside load run after its awaited Supabase call resolves, not synchronously in this effect
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === 'high') return insights.filter((i) => i.insight_data?.priority === 'high');
    if (filter === 'unread') return insights.filter((i) => !i.acted_on);
    return insights;
  }, [insights, filter]);

  const grouped = useMemo(() => {
    const buckets = new Map<string, RawInsight[]>();
    for (const ins of filtered) {
      const arr = buckets.get(ins.user_id) || [];
      arr.push(ins);
      buckets.set(ins.user_id, arr);
    }
    return Array.from(buckets.entries())
      .map(([userId, list]) => ({
        userId,
        client: clientById.get(userId),
        list,
      }))
      .filter((g) => g.client)
      .sort((a, b) => (b.list.length - a.list.length));
  }, [filtered, clientById]);

  return (
    <div className="p-4 sm:p-6 max-w-[1280px] mx-auto w-full space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
          <TheralinkMark className="h-5 w-5 text-primary" /> {t('therapistInsightsView.title')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('therapistInsightsView.subtitle')}
        </p>
      </header>

      <div className="flex items-center gap-2 flex-wrap">
        {(['all', 'high', 'unread'] as const).map((key) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
              filter === key
                ? 'bg-primary/10 border-primary/30 text-primary'
                : 'bg-card border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            {t(`therapistInsightsView.filters.${key}`)}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ml-auto">
          {loading ? t('therapistInsightsView.loading') : t('therapistInsightsView.insightCount', { count: filtered.length })}
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl border bg-card p-8 flex items-center justify-center text-muted-foreground text-sm">
          <BrandLoader className="h-4 w-4 animate-spin mr-2" /> {t('therapistInsightsView.loadingInsights')}
        </div>
      ) : grouped.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {t('therapistInsightsView.empty')}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <ClientGroup
              key={group.userId}
              client={group.client!}
              list={group.list}
              onChange={load}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ClientGroup({
  client,
  list,
  onChange,
}: {
  client: Client;
  list: RawInsight[];
  onChange: () => void;
}) {
  const { t } = useTranslation('therapist');
  const name = client.profile.nickname || t('therapistInsightsView.defaultClientName');
  return (
    <section className="rounded-2xl border bg-card">
      <header className="px-4 py-3 border-b flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-foreground">{name}</div>
          <div className="text-[11px] text-muted-foreground">
            {t('therapistInsightsView.signalCount', { count: list.length })}
          </div>
        </div>
      </header>
      <ul className="divide-y">
        {list.map((ins) => (
          <InsightRow
            key={ins.id}
            insight={ins}
            therapistClientId={client.therapistClientId}
            clientUserId={client.client_user_id}
            onChange={onChange}
          />
        ))}
      </ul>
    </section>
  );
}

function InsightRow({
  insight,
  therapistClientId,
  clientUserId,
  onChange,
}: {
  insight: RawInsight;
  therapistClientId?: string;
  clientUserId: string;
  onChange: () => void;
}) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const title = insight.insight_data?.title || t('therapistInsightsView.defaultInsightTitle');
  const description = insight.insight_data?.description || '';
  const priority = insight.insight_data?.priority || 'low';
  const priorityClass =
    priority === 'high'
      ? 'text-destructive'
      : priority === 'medium'
      ? 'text-amber-600'
      : 'text-muted-foreground';

  const [apply, applying] = useAsyncAction(async () => {
    if (!user || !therapistClientId) {
      toast({
        title: t('therapistInsightsView.cannotFileTitle'),
        description: t('therapistInsightsView.cannotFileDesc'),
        variant: 'destructive',
      });
      return;
    }
    const noteContent = `Thera noticed: ${title}\n\n${description}`.trim();
    const { error } = await supabase.from('therapist_session_notes').insert({
      therapist_id: user.id,
      client_id: clientUserId,
      note_type: 'observation',
      note_content: noteContent,
    } as any);
    if (error) {
      toast({ title: t('therapistInsightsView.saveNoteFailedTitle'), description: error.message, variant: 'destructive' });
      return;
    }
    const { error: markError } = await supabase.rpc('therapist_update_client_insight', {
      p_insight_id: insight.id,
      p_acted_on: true,
    });
    if (markError) {
      console.warn('Failed to mark insight acted_on', markError);
    }
    toast({ title: t('therapistInsightsView.filedAsNote') });
    onChange();
  });

  const [dismiss, dismissing] = useAsyncAction(async () => {
    const { error } = await supabase.rpc('therapist_update_client_insight', {
      p_insight_id: insight.id,
      p_dismissed: true,
    });
    if (error) {
      toast({ title: t('therapistInsightsView.dismissFailedTitle'), description: error.message, variant: 'destructive' });
      return;
    }
    onChange();
  });

  return (
    <li className="p-4 flex items-start gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <span className={`text-[10px] uppercase tracking-wider font-semibold ${priorityClass}`}>
            {priority}
          </span>
          {insight.acted_on && (
            <span className="text-[10px] font-medium text-primary inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> {t('therapistInsightsView.actedOn')}
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{description}</p>
        )}
        <p className="text-[10px] text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(insight.created_at), { addSuffix: true })}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Button
          size="sm"
          variant="outline"
          onClick={apply}
          disabled={applying || insight.acted_on}
          className="h-8 text-xs"
        >
          <StickyNote className="h-3.5 w-3.5 mr-1" />
          {applying ? t('therapistInsightsView.filing') : t('therapistInsightsView.applyAsNote')}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={dismiss}
          disabled={dismissing}
          className="h-8 w-8"
          aria-label={t('therapistInsightsView.dismissAria')}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
