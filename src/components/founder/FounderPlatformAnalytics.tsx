import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const cream = '#FAF7F2';
const forest = '#2F4F3E';
const taupe = '#8A7F72';
const taupeBorder = '#E3DDD3';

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

function Stat({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="rounded-md px-4 py-3" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
      <p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: taupe }}>{label}</p>
      <p className="text-2xl font-medium mt-1" style={{ color: forest }}>
        {value === null || value === undefined ? 'Not tracked yet' : String(value)}
      </p>
    </div>
  );
}

function Stats({ entries }: { entries: [string, unknown][] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {entries.map(([label, value]) => (
        <Stat key={label} label={label} value={value} />
      ))}
    </div>
  );
}

function Bars({ title, rows, valueKey = 'count' }: { title: string; rows: Row[]; valueKey?: keyof Row }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey] ?? 0)));
  return (
    <div className="mt-5">
      <p className="text-[10px] uppercase tracking-[0.14em] mb-2" style={{ color: taupe }}>{title}</p>
      {rows.length === 0 && <p className="text-sm" style={{ color: taupe }}>Nothing recorded yet.</p>}
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.label ?? r.day ?? String(r.mood)} className="flex items-center gap-3">
            <span className="w-40 shrink-0 text-xs truncate" style={{ color: forest }}>
              {r.label ?? r.day ?? `Mood ${r.mood}`}
            </span>
            <div className="flex-1 h-2 rounded-full" style={{ background: taupeBorder }}>
              <div
                className="h-2 rounded-full"
                style={{ width: `${(Number(r[valueKey] ?? 0) / max) * 100}%`, background: forest }}
              />
            </div>
            <span className="w-16 text-right text-xs" style={{ color: taupe }}>{String(r[valueKey] ?? 0)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Delta({ label, today, yesterday }: { label: string; today: number; yesterday: number }) {
  const diff = today - yesterday;
  const Icon = diff > 0 ? ArrowUp : diff < 0 ? ArrowDown : Minus;
  const colour = diff > 0 ? '#3F8F65' : diff < 0 ? '#B85A3E' : taupe;
  return (
    <div className="rounded-md px-4 py-3" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
      <p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: taupe }}>{label.replace(/_/g, ' ')}</p>
      <p className="text-2xl font-medium mt-1" style={{ color: forest }}>{today}</p>
      <p className="text-xs mt-1 inline-flex items-center gap-1" style={{ color: colour }}>
        <Icon className="w-3 h-3" /> {Math.abs(diff)} vs yesterday ({yesterday})
      </p>
    </div>
  );
}

/** Founder-only platform analytics, grouped into switchable sections. */
export function FounderPlatformAnalytics() {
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
    void load();
    const poll = setInterval(() => void load(), 60_000);
    return () => clearInterval(poll);
  }, [load]);

  const body = useMemo(() => {
    if (!data) return null;
    switch (section) {
      case 'Overview':
        return <Stats entries={Object.entries(data.overview).map(([k, v]) => [k.replace(/_/g, ' '), v])} />;
      case 'Today vs yesterday':
        return (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(data.snapshot).map(([k, v]) => (
              <Delta key={k} label={k} today={v.today} yesterday={v.yesterday} />
            ))}
          </div>
        );
      case 'Growth':
        return (
          <>
            <Bars title="Signups, last 30 days" rows={data.growth.daily_signups} />
            <Bars title="Where people signed up from" rows={data.growth.sources} />
            <Bars title="Countries" rows={data.growth.countries} />
          </>
        );
      case 'Retention':
        return <Stats entries={Object.entries(data.retention).map(([k, v]) => [k.replace(/_/g, ' '), v])} />;
      case 'Wellbeing':
        return (
          <>
            <Stats
              entries={Object.entries(data.wellbeing)
                .filter(([, v]) => typeof v !== 'object')
                .map(([k, v]) => [k.replace(/_/g, ' '), v])}
            />
            <Bars title="Mood distribution, last 30 days" rows={data.wellbeing.mood_distribution} />
            <Bars title="Weakest wellbeing dimensions" rows={data.wellbeing.dimensions} valueKey="score" />
            <Bars title="Assessments completed" rows={data.wellbeing.assessments} />
          </>
        );
      case 'AI':
        return <Stats entries={Object.entries(data.ai).map(([k, v]) => [k.replace(/_/g, ' '), v])} />;
      case 'Therapists':
        return <Stats entries={Object.entries(data.therapists).map(([k, v]) => [k.replace(/_/g, ' '), v])} />;
      case 'Communities':
        return (
          <>
            <Stats
              entries={Object.entries(data.community)
                .filter(([, v]) => typeof v !== 'object')
                .map(([k, v]) => [k.replace(/_/g, ' '), v])}
            />
            <Bars title="Largest circles" rows={data.community.top_circles} />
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
                ['monthly recurring revenue', null],
                ['churn rate', null],
              ]}
            />
            <Bars title="Therapist plans" rows={data.revenue.therapist_subscriptions} />
          </>
        );
      case 'Notifications':
        return <Stats entries={Object.entries(data.notifications).map(([k, v]) => [k.replace(/_/g, ' '), v])} />;
      case 'Feature usage':
        return (
          <>
            <Stats entries={Object.entries(data.features.core_30d).map(([k, v]) => [`${k.replace(/_/g, ' ')} (30d)`, v])} />
            <Bars title="Features used, last 30 days" rows={data.features.feature_usage_30d} />
            <Bars title="Therapeutic tools used, last 30 days" rows={data.features.tools_30d} />
          </>
        );
      case 'Health':
        return (
          <Stats
            entries={[
              ['emails failed (7d)', data.notifications.emails_failed_7d],
              ['crash rate', null],
              ['api error rate', null],
              ['ai latency', null],
            ]}
          />
        );
      default:
        return null;
    }
  }, [data, section]);

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: taupe }}>
          Platform analytics
        </h2>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        >
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {SECTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className="px-3 py-1 rounded-full text-xs whitespace-nowrap"
            style={{
              border: `1px solid ${taupeBorder}`,
              background: section === s ? forest : 'transparent',
              color: section === s ? cream : forest,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {error && <p className="text-sm" style={{ color: '#B85A3E' }}>{error}</p>}
      {loading && <p className="text-sm" style={{ color: taupe }}>Loading analytics…</p>}
      {body}

      {data && (
        <p className="text-[11px] mt-4" style={{ color: taupe }}>
          Updated {new Date(data.generated_at).toLocaleTimeString()}. Metrics marked “Not tracked yet” have no source
          of truth in the app — they will stay blank rather than show an invented number.
        </p>
      )}
    </div>
  );
}
