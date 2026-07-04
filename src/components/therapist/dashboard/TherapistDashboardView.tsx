import { useEffect, useMemo, useState } from 'react';
import { format, subDays } from 'date-fns';
import { Users, Calendar, CheckSquare, Heart, AlertTriangle, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import type { Client, Assignment } from '../types';
import { StatCard } from './StatCard';
import { ClientListRow } from './ClientListRow';
import { TodaysSessionsCard } from './TodaysSessionsCard';
import { AlertsPanelCard } from './AlertsPanelCard';
import { QuickNoteCard } from './QuickNoteCard';
import { RecentCheckInsPanel } from './RecentCheckInsPanel';

interface TherapistDashboardViewProps {
  activeClients: Client[];
  assignments: Assignment[];
  sessionsThisWeek: number;
  onSelectClient: (client: Client) => void;
  onInviteClick: () => void;
  onJumpToInsights?: () => void;
}

type Filter = 'all' | 'alerts' | 'today';

interface ClientTagsMap {
  [clientId: string]: string[];
}

function greetingFor(name: string | null | undefined, tFn: (key: string) => string): string {
  const hour = new Date().getHours();
  const slot = hour < 12 ? tFn('dashboard.greeting.morning')
    : hour < 17 ? tFn('dashboard.greeting.afternoon')
    : tFn('dashboard.greeting.evening');
  return name ? `${slot}, ${name}` : slot;
}

export function TherapistDashboardView({
  activeClients,
  assignments,
  sessionsThisWeek,
  onSelectClient,
  onInviteClick,
  onJumpToInsights,
}: TherapistDashboardViewProps) {
  const { user, profile } = useAuth();
  const { t } = useTranslation('therapist');

  const [filter, setFilter] = useState<Filter>('all');
  const [checkInsToday, setCheckInsToday] = useState(0);
  const [moodAvg, setMoodAvg] = useState<{ current: number | null; prev: number | null }>({ current: null, prev: null });
  const [todaySessionsCount, setTodaySessionsCount] = useState(0);
  const [tagsByClient, setTagsByClient] = useState<ClientTagsMap>({});

  // Aggregate cross-client metrics: today's check ins + 7-day mood avg + tags per client.
  useEffect(() => {
    if (!user || activeClients.length === 0) return;
    let cancelled = false;
    (async () => {
      const internalIds = activeClients.filter(c => !c.is_external && c.client_user_id).map(c => c.client_user_id!);
      if (internalIds.length === 0) return;

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const sevenAgo = subDays(new Date(), 7);
      const fourteenAgo = subDays(new Date(), 14);

      // We need feeling_tags + recent mood — fetch via parallel RPC calls (one per client, capped).
      const results = await Promise.all(
        internalIds.slice(0, 30).map((cid) =>
          supabase.rpc('get_client_checkins_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: cid,
            p_limit: 14,
          }).then(r => ({ cid, data: (r.data as any[]) || [] }))
        )
      );

      if (cancelled) return;

      let todayCount = 0;
      const moodsCurrent: number[] = [];
      const moodsPrev: number[] = [];
      const tagMap: ClientTagsMap = {};

      results.forEach(({ cid, data }) => {
        // Per-client most-recent feeling tags (top 2)
        const tagCounts: Record<string, number> = {};
        data.forEach((ci) => {
          const created = new Date(ci.created_at);
          if (created >= todayStart) todayCount += 1;
          if (created >= sevenAgo) moodsCurrent.push(ci.mood_int);
          else if (created >= fourteenAgo) moodsPrev.push(ci.mood_int);
          (ci.feeling_tags || []).forEach((tag: string) => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        });
        tagMap[cid] = Object.entries(tagCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .map(([t]) => t);
      });

      const avg = (arr: number[]) => arr.length ? +(arr.reduce((s, n) => s + n, 0) / arr.length).toFixed(1) : null;

      setCheckInsToday(todayCount);
      setMoodAvg({ current: avg(moodsCurrent), prev: avg(moodsPrev) });
      setTagsByClient(tagMap);
    })();
    return () => { cancelled = true; };
  }, [user, activeClients]);

  // Today's session count (lightweight standalone query).
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(); dayEnd.setHours(23, 59, 59, 999);
      const { count } = await (supabase as any)
        .from('therapist_client_video_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'scheduled')
        .gte('scheduled_for', dayStart.toISOString())
        .lte('scheduled_for', dayEnd.toISOString());
      if (!cancelled) setTodaySessionsCount(count ?? 0);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const alertCount = useMemo(
    () => activeClients.filter((c) => c.hasRiskFlag || c.moodTrend === 'down').length,
    [activeClients]
  );

  const filteredClients = useMemo(() => {
    if (filter === 'alerts') return activeClients.filter((c) => c.hasRiskFlag || c.moodTrend === 'down');
    // "today" filter is best-effort: clients with a check in today (proxy for engagement).
    if (filter === 'today') {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      return activeClients.filter((c) => c.lastCheckIn && new Date(c.lastCheckIn.created_at) >= today);
    }
    return activeClients;
  }, [activeClients, filter]);

  const moodDeltaText = (() => {
    if (moodAvg.current == null) return t('dashboard.stats.noMoodYet');
    if (moodAvg.prev == null) return t('dashboard.stats.last7Days');
    const diff = +(moodAvg.current - moodAvg.prev).toFixed(1);
    if (Math.abs(diff) < 0.2) return t('dashboard.stats.stableVsPrior');
    const arrow = diff > 0 ? '↑' : '↓';
    return `${arrow} ${Math.abs(diff)} ${t('dashboard.stats.vsPrevWeek')}`;
  })();

  const moodDeltaWarn = moodAvg.current != null && moodAvg.prev != null && (moodAvg.current - moodAvg.prev) <= -0.5;

  const today = format(new Date(), 'EEEE, MMMM d');
  const greeting = greetingFor(profile?.nickname, t);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1280px] mx-auto">
      {/* Top bar */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{greeting}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {today} · {todaySessionsCount} {todaySessionsCount === 1 ? t('dashboard.sessionToday') : t('dashboard.sessionsToday')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {alertCount > 0 && (
            <button
              onClick={onJumpToInsights}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-destructive/10 hover:bg-destructive/15 text-destructive text-xs font-medium transition-colors"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {alertCount} {t('dashboard.alertsPill')}
            </button>
          )}
          <Button onClick={onInviteClick} size="sm" className="rounded-full">
            <Plus className="h-3.5 w-3.5 mr-1" />
            {t('dashboard.newClient')}
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t('dashboard.stats.activeClients')}
          value={activeClients.length}
          sub={`${activeClients.length} ${t('dashboard.stats.allEngaged')}`}
          icon={Users}
          delayClass="[animation-delay:0ms]"
        />
        <StatCard
          label={t('dashboard.stats.sessionsThisWeek')}
          value={sessionsThisWeek}
          sub={`${todaySessionsCount} ${t('dashboard.stats.todayRemaining')}`}
          icon={Calendar}
          delayClass="[animation-delay:50ms]"
        />
        <StatCard
          label={t('dashboard.stats.checkInsToday')}
          value={checkInsToday}
          sub={t('dashboard.stats.acrossAllClients')}
          icon={CheckSquare}
          delayClass="[animation-delay:100ms]"
        />
        <StatCard
          label={t('dashboard.stats.avgClientMood')}
          value={moodAvg.current != null ? moodAvg.current : '—'}
          sub={moodDeltaText}
          icon={Heart}
          warn={moodDeltaWarn}
          delayClass="[animation-delay:150ms]"
        />
      </div>

      {/* Two-column body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        {/* Left — clients list */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">{t('dashboard.allClients')}</h2>
            <div className="flex items-center gap-1">
              {(['all', 'alerts', 'today'] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
                    filter === f
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent'
                  }`}
                >
                  {t(`dashboard.filters.${f}`)}
                </button>
              ))}
            </div>
          </div>

          {filteredClients.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">{t('dashboard.noMatchingClients')}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredClients.map((client, idx) => (
                <ClientListRow
                  key={client.id}
                  client={client}
                  tags={client.client_user_id ? tagsByClient[client.client_user_id] || [] : []}
                  onSelect={onSelectClient}
                  delayClass={`[animation-delay:${Math.min(idx * 40, 240)}ms]`}
                />
              ))}
            </div>
          )}
        </section>

        {/* Right — three stacked cards */}
        <aside className="lg:col-span-5 space-y-4">
          <TodaysSessionsCard clients={activeClients} onSelectClient={onSelectClient} />
          <RecentCheckInsPanel
            clients={activeClients}
            onSelectClient={(cid) => {
              const c = activeClients.find((x) => x.client_user_id === cid);
              if (c) onSelectClient(c);
            }}
          />
          <AlertsPanelCard clients={activeClients} onSelectClient={onSelectClient} />
          <QuickNoteCard clients={activeClients} />
        </aside>
      </div>
    </div>
  );
}
