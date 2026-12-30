import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshCw, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { TFunction } from 'i18next';

const cream = 'hsl(var(--card))';
const forest = 'hsl(var(--foreground))';
const taupe = 'hsl(var(--muted-foreground))';
const taupeBorder = 'hsl(var(--card-border))';

type Row = { label: string; count?: number; users?: number; score?: number; avg_score?: number; mood?: number; day?: string };

interface Analytics {
  generated_at: string;
  overview: Record<string, number>;
  growth: { countries: Row[]; sources: Row[]; daily_signups: Row[] };
  retention: Record<string, number>;
  wellbeing: Record<string, unknown> & { mood_distribution: Row[]; dimensions: Row[]; assessments: Row[] };
  ai: Record<string, number | null>;
  therapists: Record<string, number | null>;
  community: Record<string, unknown> & { top_circles: Row[] };
  revenue: Record<string, unknown> & { therapist_subscriptions: Row[] };
  notifications: Record<string, number>;
  features: {
    feature_usage_30d: Row[];
    tools_30d: Row[];
    core_30d: Record<string, number>;
  };
  snapshot: Record<string, { today: number; yesterday: number }>;
}

const SECTIONS = [
  'Overview',
  'Today vs yesterday',
  'Growth',
  'Retention',
  'Wellbeing',
  'AI',
  'Therapists',
  'Communities',
  'Revenue',
  'Notifications',
  'Feature usage',
  'Health',
] as const;

type Section = (typeof SECTIONS)[number];

const SECTION_KEYS: Record<Section, string> = {
  'Overview': 'overview',
  'Today vs yesterday': 'todayVsYesterday',
  'Growth': 'growth',
  'Retention': 'retention',
  'Wellbeing': 'wellbeing',
  'AI': 'ai',
  'Therapists': 'therapists',
  'Communities': 'communities',
  'Revenue': 'revenue',
  'Notifications': 'notifications',
  'Feature usage': 'featureUsage',
  'Health': 'health',
};

function Stat({ label, value, t }: { label: string; value: unknown; t: TFunction }) {
  return (
    <div className="rounded-[18px] px-4 py-3" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
      <p className="text-[14px]" style={{ color: taupe }}>{label}</p>
      <p className="text-2xl font-medium mt-1" style={{ color: forest }}>
        {value === null || value === undefined ? t('founderPlatformAnalytics.notTrackedYet') : String(value)}
      </p>
    </div>
  );
}

function Stats({ entries, t }: { entries: [string, unknown][]; t: TFunction }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {entries.map(([label, value]) => (
        <Stat key={label} label={label} value={value} t={t} />
      ))}
    </div>
  );
}

function Bars({ title, rows, valueKey = 'count', t }: { title: string; rows: Row[]; valueKey?: keyof Row; t: TFunction }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey] ?? 0)));
  return (
    <div className="mt-5">
      <p className="text-[14px] mb-2" style={{ color: taupe }}>{title}</p>
      {rows.length === 0 && <p className="text-sm" style={{ color: taupe }}>{t('founderPlatformAnalytics.nothingRecordedYet')}</p>}
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.label ?? r.day ?? String(r.mood)} className="flex items-center gap-3">
            <span className="w-40 shrink-0 text-[13px] truncate" style={{ color: forest }}>
              {r.label ?? r.day ?? `Mood ${r.mood}`}
            </span>
            <div className="flex-1 h-2 rounded-full" style={{ background: taupeBorder }}>
              <div
                className="h-2 rounded-full"
                style={{ width: `${(Number(r[valueKey] ?? 0) / max) * 100}%`, background: forest }}
              />
            </div>
            <span className="w-16 text-right text-[13px]" style={{ color: taupe }}>{String(r[valueKey] ?? 0)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Delta({ label, today, yesterday, t }: { label: string; today: number; yesterday: number; t: TFunction }) {
  const diff = today - yesterday;
  const Icon = diff > 0 ? ArrowUp : diff < 0 ? ArrowDown : Minus;
  const colour = diff > 0 ? 'hsl(var(--sage))' : diff < 0 ? 'hsl(var(--destructive))' : taupe;
  return (
    <div className="rounded-[18px] px-4 py-3" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
      <p className="text-[14px]" style={{ color: taupe }}>{label.replace(/_/g, ' ')}</p>
      <p className="text-2xl font-medium mt-1" style={{ color: forest }}>{today}</p>
      <p className="text-[13px] mt-1 inline-flex items-center gap-1" style={{ color: colour }}>
        <Icon className="w-3 h-3" /> {t('founderPlatformAnalytics.vsYesterday', { diff: Math.abs(diff), yesterday })}
      </p>
    </div>
  );
}

/** Founder-only platform analytics, grouped into switchable sections. */
export function FounderPlatformAnalytics() {
  const { t } = useTranslation('admin');
  const [data, setData] = useState<Analytics | null>(null);
  const [section, setSection] = useState<Section>('Overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data: res, error: rpcError } = await supabase.rpc('founder_platform_analytics' as any);
    setLoading(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setError(null);
    setData(res as unknown as Analytics);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount + polling; setState calls inside load run after its awaited call resolves, not synchronously in this effect
    void load();
    const poll = setInterval(() => void load(), 60_000);
    return () => clearInterval(poll);
  }, [load]);

  const body = useMemo(() => {
    if (!data) return null;
    switch (section) {
      case 'Overview':
        return <Stats entries={Object.entries(data.overview).map(([k, v]) => [k.replace(/_/g, ' '), v])} t={t} />;
      case 'Today vs yesterday':
        return (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(data.snapshot).map(([k, v]) => (
              <Delta key={k} label={k} today={v.today} yesterday={v.yesterday} t={t} />
            ))}
          </div>
        );
      case 'Growth':
        return (
          <>
            <Bars title={t('founderPlatformAnalytics.charts.signupsLast30Days')} rows={data.growth.daily_signups} t={t} />
            <Bars title={t('founderPlatformAnalytics.charts.signupSources')} rows={data.growth.sources} t={t} />
            <Bars title={t('founderPlatformAnalytics.charts.countries')} rows={data.growth.countries} t={t} />
          </>
        );
      case 'Retention':
        return <Stats entries={Object.entries(data.retention).map(([k, v]) => [k.replace(/_/g, ' '), v])} t={t} />;
      case 'Wellbeing':
        return (
          <>
            <Stats
              entries={Object.entries(data.wellbeing)
                .filter(([, v]) => typeof v !== 'object')
                .map(([k, v]) => [k.replace(/_/g, ' '), v])}
              t={t}
            />
            <Bars title={t('founderPlatformAnalytics.charts.moodDistribution')} rows={data.wellbeing.mood_distribution} t={t} />
            <Bars title={t('founderPlatformAnalytics.charts.weakestDimensions')} rows={data.wellbeing.dimensions} valueKey="score" t={t} />
            <Bars title={t('founderPlatformAnalytics.charts.assessmentsCompleted')} rows={data.wellbeing.assessments} t={t} />
          </>
        );
      case 'AI':
        return <Stats entries={Object.entries(data.ai).map(([k, v]) => [k.replace(/_/g, ' '), v])} t={t} />;
      case 'Therapists':
        return <Stats entries={Object.entries(data.therapists).map(([k, v]) => [k.replace(/_/g, ' '), v])} t={t} />;
      case 'Communities':
        return (
          <>
            <Stats
              entries={Object.entries(data.community)
                .filter(([, v]) => typeof v !== 'object')
                .map(([k, v]) => [k.replace(/_/g, ' '), v])}
              t={t}
            />
            <Bars title={t('founderPlatformAnalytics.charts.largestCircles')} rows={data.community.top_circles} t={t} />
          </>
        );
      case 'Revenue':
        return (
          <>
            <Stats
              entries={[
                ...Object.entries(data.revenue)
                  .filter(([, v]) => typeof v !== 'object')
                  .map(([k, v]) => [k.replace(/_/g, ' '), v] as [string, unknown]),
                [t('founderPlatformAnalytics.revenueExtra.mrr'), null],
                [t('founderPlatformAnalytics.revenueExtra.churnRate'), null],
              ]}
              t={t}
            />
            <Bars title={t('founderPlatformAnalytics.charts.therapistPlans')} rows={data.revenue.therapist_subscriptions} t={t} />
          </>
        );
      case 'Notifications':
        return <Stats entries={Object.entries(data.notifications).map(([k, v]) => [k.replace(/_/g, ' '), v])} t={t} />;
      case 'Feature usage':
        return (
          <>
            <Stats entries={Object.entries(data.features.core_30d).map(([k, v]) => [`${k.replace(/_/g, ' ')} (30d)`, v])} t={t} />
            <Bars title={t('founderPlatformAnalytics.charts.featuresUsed30d')} rows={data.features.feature_usage_30d} t={t} />
            <Bars title={t('founderPlatformAnalytics.charts.toolsUsed30d')} rows={data.features.tools_30d} t={t} />
          </>
        );
      case 'Health':
        return (
          <Stats
            entries={[
              [t('founderPlatformAnalytics.health.emailsFailed7d'), data.notifications.emails_failed_7d],
              [t('founderPlatformAnalytics.health.crashRate'), null],
              [t('founderPlatformAnalytics.health.apiErrorRate'), null],
              [t('founderPlatformAnalytics.health.aiLatency'), null],
            ]}
            t={t}
          />
        );
      default:
        return null;
    }
  }, [data, section, t]);

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2 className="text-[14px]" style={{ color: taupe }}>
          {t('founderPlatformAnalytics.platformAnalytics')}
        </h2>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[18px] text-[13px]"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        >
          <RefreshCw className="w-3 h-3" /> {t('founderPlatformAnalytics.refresh')}
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {SECTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className="px-3 py-1 rounded-full text-[13px] whitespace-nowrap"
            style={{
              border: `1px solid ${taupeBorder}`,
              background: section === s ? forest : 'transparent',
              color: section === s ? cream : forest,
            }}
          >
            {t(`founderPlatformAnalytics.sections.${SECTION_KEYS[s]}`)}
          </button>
        ))}
      </div>

      {error && <p className="text-sm" style={{ color: 'hsl(var(--destructive))' }}>{error}</p>}
      {loading && <p className="text-sm" style={{ color: taupe }}>{t('founderPlatformAnalytics.loadingAnalytics')}</p>}
      {body}

      {data && (
        <p className="text-[11px] mt-4" style={{ color: taupe }}>
          {t('founderPlatformAnalytics.updatedAt', { time: new Date(data.generated_at).toLocaleTimeString() })}
        </p>
      )}
    </div>
  );
}
