import { useEffect, useMemo, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { ArrowUpDown, RefreshCw, Download, X, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { fmtRelativeExact, fmtDate, humanRate, lightForRate, lightForDelta, frequencyColor, type Light } from "@/lib/founder/formatters";
import { exportCsv } from "@/lib/founder/exportCsv";
import { FounderCopilot } from "@/components/founder/FounderCopilot";
import { FounderLiveUsers } from "@/components/founder/FounderLiveUsers";
import { FounderActivityFeed } from "@/components/founder/FounderActivityFeed";
import { FounderPlatformAnalytics } from "@/components/founder/FounderPlatformAnalytics";



const FOUNDER_EMAIL = "boluwatifeadegboro3@gmail.com";

// ============== Palette ==============
const cream = "#FAF6EF";
const taupe = "#8B7E6E";
const taupeBorder = "#E4DDD0";
const forest = "#1F3A2E";
const sage = "#5C7E5C";
const sageBg = "#E6EFE7";
const amber = "#B8862F";
const amberBg = "#FBF1DD";
const terracotta = "#B85A3E";
const terracottaBg = "#F6E2DA";

const LIGHT_COLOR: Record<Light, string> = { green: sage, amber, red: terracotta };

// ============== Types ==============
type QuickStats = {
  therapist_signups: { current: number; prev: number };
  client_signups: { current: number; prev: number };
  activated_therapists: number;
  activated_clients: number;
  live_pairs: number;
  active_users_wow: { current: number; prev: number };
};

type Therapist = {
  user_id: string; name: string; email: string;
  signed_up: string | null; last_active_at: string | null;
  usage_frequency: "Daily" | "Weekly" | "Occasional" | "Inactive";
  clients_connected: number; digests_received: number;
  discoverability: string | null; activated: boolean; source: string;
};

type Client = {
  user_id: string; name: string; email: string;
  signed_up: string | null; last_active_at: string | null;
  usage_frequency: "Daily" | "Weekly" | "Occasional" | "Inactive";
  checkins_total: number; moments_total: number; moments_kinds: string[];
  ai_conversations: number; therapist_connected: boolean;
  source: string; activated: boolean;
};

type Pair = {
  therapist_name: string; client_name: string;
  connected_at: string | null;
  last_checkin_shared: string | null;
  last_digest_at: string | null;
  status: "Active" | "Stalled";
};

type DashboardData = {
  generated_at: string;
  header_health: { status: Light; sentence: string };
  quick_stats: QuickStats;
  acquisition: {
    new_this_week: { therapists: number; clients: number };
    source_breakdown: { source: string; count: number }[];
    daily_signups_14d: { date: string; therapists: number; clients: number }[];
    three_week_comparison: { this_week: number; last_week: number; prior_week: number };
  };
  therapist_funnel: { step: string; count: number }[];
  client_funnel: { step: string; count: number }[];
  therapists: Therapist[];
  clients: Client[];
  engagement: {
    checkins_this_week: number; checkins_prev_week: number;
    moments_breakdown: { kind: string; count: number }[];
    ai_conversations_this_week: number;
    digests_opened_this_week: number;
    focus_areas_updated_this_week: number;
    voice_notes_this_week: number;
  };
  pairs: Pair[];
  retention: {
    day7_return: { numerator: number; denominator: number };
    day30_return: { numerator: number; denominator: number };
    never_returned: number;
    at_risk: { user_id: string; name: string; email: string; last_active_at: string | null; days_prev_week: number }[];
  };
  focus_areas_ranked: { focus: string; count: number }[];
  section_insights: Record<string, string>;
  action_prompts: string[];
};

// ============== Small primitives ==============
function Dot({ light }: { light: Light }) {
  return <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ background: LIGHT_COLOR[light] }} />;
}

function Insight({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-serif italic text-lg leading-snug mb-4" style={{ color: forest, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {children}
    </p>
  );
}

function SectionHeader({ title, insight }: { title: string; insight?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium mb-3" style={{ color: taupe }}>{title}</h2>
      {insight && <Insight>{insight}</Insight>}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card rounded-md p-5 ${className}`} style={{ border: `1px solid ${taupeBorder}` }}>
      {children}
    </div>
  );
}

function StatusPill({ label, tone }: { label: string; tone: Light }) {
  const bg = tone === "green" ? sageBg : tone === "amber" ? amberBg : terracottaBg;
  const color = LIGHT_COLOR[tone];
  return (
    <span className="inline-block px-2 py-0.5 text-[11px] font-medium rounded-sm" style={{ color, background: bg }}>
      {label}
    </span>
  );
}

// ============== Sortable header ==============
type SortDir = "asc" | "desc";
function useSort<K extends string>(initial: K, initialDir: SortDir = "desc") {
  const [current, setCurrent] = useState<K>(initial);
  const [dir, setDir] = useState<SortDir>(initialDir);
  const toggle = (k: K) => {
    if (k === current) setDir(dir === "asc" ? "desc" : "asc");
    else { setCurrent(k); setDir("desc"); }
  };
  return { current, dir, toggle };
}

function SortHeader<K extends string>({ label, k, current, dir, onClick }:
  { label: string; k: K; current: K; dir: SortDir; onClick: (k: K) => void }) {
  const active = k === current;
  return (
    <th className="text-left px-3 py-2 font-normal text-[10px] tracking-wider uppercase select-none whitespace-nowrap" style={{ color: taupe }}>
      <button type="button" onClick={() => onClick(k)} className="inline-flex items-center gap-1" style={{ color: active ? forest : taupe }}>
        {label}
        <ArrowUpDown className="h-3 w-3" style={{ opacity: active ? 1 : 0.35 }} />
        {active && <span className="text-[9px]">{dir === "asc" ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
}

function cmp(a: unknown, b: unknown, dir: SortDir): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  let r: number;
  if (typeof a === "number" && typeof b === "number") r = a - b;
  else if (typeof a === "boolean" && typeof b === "boolean") r = a === b ? 0 : a ? -1 : 1;
  else {
    const da = Date.parse(String(a)); const db = Date.parse(String(b));
    if (!Number.isNaN(da) && !Number.isNaN(db)) r = da - db;
    else r = String(a).localeCompare(String(b));
  }
  return dir === "asc" ? r : -r;
}

// ============== Quick stat card ==============
function StatCard({ label, current, prev, suffix = "" }: { label: string; current: number; prev?: number; suffix?: string }) {
  const delta = prev !== undefined ? current - prev : undefined;
  const up = delta !== undefined && delta > 0;
  const down = delta !== undefined && delta < 0;
  return (
    <Card className="flex flex-col gap-1">
      <div className="text-[10px] uppercase tracking-wider" style={{ color: taupe }}>{label}</div>
      <div className="flex items-baseline gap-2">
        <div className="text-3xl font-serif" style={{ color: forest, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          {current}{suffix}
        </div>
        {delta !== undefined && delta !== 0 && (
          <span className="inline-flex items-center text-xs" style={{ color: up ? sage : terracotta }}>
            {up && <ArrowUpRight className="w-3 h-3" />}{down && <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(delta)}
          </span>
        )}
      </div>
      {prev !== undefined && (
        <div className="text-[10px]" style={{ color: taupe }}>vs {prev} last week</div>
      )}
    </Card>
  );
}

// ============== Bar chart (lightweight, no library) ==============
function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3 text-xs py-1.5">
      <div className="w-32 truncate" style={{ color: forest }}>{label}</div>
      <div className="flex-1 h-2 rounded-sm overflow-hidden" style={{ background: "#F2EBE0" }}>
        <div className="h-full rounded-sm transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="w-8 text-right tabular-nums" style={{ color: taupe }}>{value}</div>
    </div>
  );
}

// ============== Daily signups chart ==============
function DailyChart({ data }: { data: { date: string; therapists: number; clients: number }[] }) {
  const max = Math.max(1, ...data.map(d => d.therapists + d.clients));
  return (
    <div className="flex items-end gap-1 h-24">
      {data.map(d => {
        const total = d.therapists + d.clients;
        const h = (total / max) * 100;
        return (
          <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full rounded-t-sm flex flex-col justify-end" style={{ height: `${h}%`, minHeight: total > 0 ? 4 : 0 }}>
              {d.therapists > 0 && <div style={{ height: `${(d.therapists / total) * 100}%`, background: forest }} />}
              {d.clients > 0 && <div style={{ height: `${(d.clients / total) * 100}%`, background: sage }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============== Funnel ==============
function Funnel({ title, steps }: { title: string; steps: { step: string; count: number }[] }) {
  const top = steps[0]?.count ?? 0;
  return (
    <Card>
      <div className="text-xs font-medium mb-3" style={{ color: forest }}>{title}</div>
      <div className="space-y-2">
        {steps.map((s, i) => {
          const pct = top > 0 ? (s.count / top) * 100 : 0;
          const prev = i > 0 ? steps[i - 1].count : null;
          const drop = prev !== null && prev > 0 ? Math.round(((prev - s.count) / prev) * 100) : null;
          return (
            <div key={s.step}>
              <div className="flex items-baseline justify-between text-xs mb-1">
                <span style={{ color: forest }}>{s.step}</span>
                <span style={{ color: taupe }}>
                  {s.count}{top > 0 && ` (${Math.round((s.count / top) * 100)}%)`}
                  {drop !== null && drop > 0 && <span className="ml-2" style={{ color: terracotta }}>−{drop}%</span>}
                </span>
              </div>
              <div className="h-1.5 rounded-sm overflow-hidden" style={{ background: "#F2EBE0" }}>
                <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, background: forest }} />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ============== Detail drawer ==============
function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-card w-full max-w-md h-full overflow-y-auto p-6" style={{ borderLeft: `1px solid ${taupeBorder}` }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-xl" style={{ color: forest, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-cream-deep rounded"><X className="w-4 h-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ============== Main page ==============
type ThKey = keyof Therapist;
type ClKey = keyof Client;

export default function Founder() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [recentSignups, setRecentSignups] = useState<Array<{
    user_id: string; name: string; email: string; role: string;
    source_label: string; utm_source: string | null; utm_campaign: string | null;
    referrer: string | null; signed_up_at: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const thSort = useSort<ThKey>("last_active_at", "desc");
  const clSort = useSort<ClKey>("last_active_at", "desc");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error: rpcError } = await supabase.rpc("founder_dashboard_data" as any);
    if (rpcError) setError(rpcError.message);
    else setData(result as unknown as DashboardData);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: rs } = await supabase.rpc("founder_recent_signups" as any, { _limit: 100, _days: 30 });
    if (Array.isArray(rs)) setRecentSignups(rs as any);
    setLoading(false);
  }, []);

  useEffect(() => {
    document.title = "Founder · Theralink";
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex,nofollow");
    fetchData();
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, [fetchData]);

  const sortedTherapists = useMemo(() => {
    const arr = [...(data?.therapists ?? [])];
    arr.sort((a, b) => cmp(a[thSort.current], b[thSort.current], thSort.dir));
    return arr;
  }, [data, thSort.current, thSort.dir]);

  const sortedClients = useMemo(() => {
    const arr = [...(data?.clients ?? [])];
    arr.sort((a, b) => cmp(a[clSort.current], b[clSort.current], clSort.dir));
    return arr;
  }, [data, clSort.current, clSort.dir]);

  if (authLoading) return null;
  if (!user || user.email?.toLowerCase() !== FOUNDER_EMAIL) {
    return <Navigate to="/" replace />;
  }

  const qs = data?.quick_stats;
  const ins = data?.section_insights ?? {};

  const headerLight: Light = data?.header_health.status ?? "amber";
  const headerBg = headerLight === "green" ? sageBg : headerLight === "amber" ? amberBg : terracottaBg;

  return (
    <div
      className="min-h-screen font-sans transition-opacity duration-[400ms]"
      style={{ background: cream, color: forest, opacity: mounted ? 1 : 0, fontFamily: "'Outfit', system-ui, sans-serif" }}
    >
      <div className="max-w-[1400px] mx-auto px-6 py-8">

        {/* ============ Top bar ============ */}
        <div className="flex items-baseline justify-between gap-6 mb-6">
          <h1 className="font-serif text-3xl" style={{ color: forest, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Theralink · Founder
          </h1>
          <div className="flex items-center gap-3 text-xs" style={{ color: taupe }}>
            {data?.generated_at && <span>Updated {fmtRelativeExact(data.generated_at)}</span>}
            <button
              onClick={fetchData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-cream transition-colors"
              style={{ border: `1px solid ${taupeBorder}`, color: forest }}
            >
              <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {/* ============ Health banner ============ */}
        {data && (
          <div
            className="rounded-md px-5 py-4 mb-8 flex items-center gap-3"
            style={{ background: headerBg, border: `1px solid ${LIGHT_COLOR[headerLight]}33` }}
          >
            <Dot light={headerLight} />
            <p className="font-serif italic text-lg" style={{ color: forest, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {data.header_health.sentence}
            </p>
          </div>
        )}

        {/* ============ AI copilot briefing ============ */}
        <FounderCopilot />

        <FounderLiveUsers />

        <FounderActivityFeed />

        <FounderPlatformAnalytics />


        {error && (
          <Card className="mb-6"><p style={{ color: terracotta }}>{error}</p></Card>
        )}

        {loading && !data && (
          <Card><p style={{ color: taupe }}>Loading…</p></Card>
        )}

        {data && qs && (
          <>
            {/* ============ Quick stats ============ */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-12">
              <StatCard label="Therapist signups" current={qs.therapist_signups.current} prev={qs.therapist_signups.prev} />
              <StatCard label="Client signups" current={qs.client_signups.current} prev={qs.client_signups.prev} />
              <StatCard label="Activated therapists" current={qs.activated_therapists} />
              <StatCard label="Activated clients" current={qs.activated_clients} />
              <StatCard label="Live pairs" current={qs.live_pairs} />
              <StatCard label="Active users (7d)" current={qs.active_users_wow.current} prev={qs.active_users_wow.prev} />
            </div>

            {/* ============ Acquisition ============ */}
            <section className="mb-12">
              <SectionHeader title="Acquisition" insight={ins.acquisition} />
              <div className="grid md:grid-cols-3 gap-4">
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: taupe }}>New this week</div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span>Therapists</span><span style={{ color: forest }}>{data.acquisition.new_this_week.therapists}</span></div>
                    <div className="flex justify-between"><span>Clients</span><span style={{ color: forest }}>{data.acquisition.new_this_week.clients}</span></div>
                  </div>
                  <div className="mt-4 pt-3 border-t" style={{ borderColor: taupeBorder }}>
                    <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: taupe }}>3-week trend</div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between"><span>This week</span><span>{data.acquisition.three_week_comparison.this_week}</span></div>
                      <div className="flex justify-between"><span>Last week</span><span>{data.acquisition.three_week_comparison.last_week}</span></div>
                      <div className="flex justify-between"><span>Prior week</span><span>{data.acquisition.three_week_comparison.prior_week}</span></div>
                    </div>
                  </div>
                </Card>
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-3" style={{ color: taupe }}>Signup source (this week)</div>
                  {data.acquisition.source_breakdown.length === 0 ? (
                    <p className="text-xs" style={{ color: taupe }}>No signups this week.</p>
                  ) : (
                    data.acquisition.source_breakdown.map(s => {
                      const max = data.acquisition.source_breakdown[0].count;
                      return <BarRow key={s.source} label={s.source} value={s.count} max={max} color={forest} />;
                    })
                  )}
                </Card>
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-3" style={{ color: taupe }}>Signups · last 14 days</div>
                  <DailyChart data={data.acquisition.daily_signups_14d} />
                  <div className="flex items-center gap-4 mt-3 text-[10px]" style={{ color: taupe }}>
                    <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ background: forest }} />Therapists</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ background: sage }} />Clients</span>
                  </div>
                </Card>
              </div>

              {/* Recent signups with names */}
              <div className="mt-4">
                <Card className="!p-0 overflow-x-auto">
                  <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${taupeBorder}` }}>
                    <div className="text-[10px] uppercase tracking-wider" style={{ color: taupe }}>
                      Recent signups · last 30 days ({recentSignups.length})
                    </div>
                  </div>
                  {recentSignups.length === 0 ? (
                    <p className="px-5 py-4 text-xs" style={{ color: taupe }}>No signups in the last 30 days.</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead style={{ background: cream, borderBottom: `1px solid ${taupeBorder}` }}>
                        <tr>
                          <th className="text-left px-3 py-2 font-normal text-[10px] tracking-wider uppercase" style={{ color: taupe }}>Name</th>
                          <th className="text-left px-3 py-2 font-normal text-[10px] tracking-wider uppercase" style={{ color: taupe }}>Email</th>
                          <th className="text-left px-3 py-2 font-normal text-[10px] tracking-wider uppercase" style={{ color: taupe }}>Role</th>
                          <th className="text-left px-3 py-2 font-normal text-[10px] tracking-wider uppercase" style={{ color: taupe }}>Signed up from</th>
                          <th className="text-left px-3 py-2 font-normal text-[10px] tracking-wider uppercase" style={{ color: taupe }}>When</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentSignups.map((r) => (
                          <tr key={r.user_id} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                            <td className="px-3 py-2" style={{ color: forest }}>{r.name}</td>
                            <td className="px-3 py-2" style={{ color: taupe }}>{r.email}</td>
                            <td className="px-3 py-2 capitalize" style={{ color: forest }}>{r.role}</td>
                            <td className="px-3 py-2" style={{ color: forest }}>
                              {r.source_label}
                              {r.utm_campaign ? <span style={{ color: taupe }}> · {r.utm_campaign}</span> : null}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap" style={{ color: taupe }}>{fmtRelativeExact(r.signed_up_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </Card>
              </div>
            </section>

            {/* ============ Funnels ============ */}
            <section className="mb-12">
              <SectionHeader title="Activation funnels" insight={ins.activation} />
              <div className="grid md:grid-cols-2 gap-4">
                <Funnel title="Therapist activation" steps={data.therapist_funnel} />
                <Funnel title="Client activation" steps={data.client_funnel} />
              </div>
            </section>

            {/* ============ Therapist table ============ */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: taupe }}>Therapists</h2>
                <button
                  onClick={() => exportCsv(`therapists-${new Date().toISOString().slice(0,10)}.csv`, sortedTherapists as unknown as Record<string, unknown>[])}
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md hover:bg-cream"
                  style={{ border: `1px solid ${taupeBorder}`, color: forest }}
                >
                  <Download className="w-3 h-3" /> CSV
                </button>
              </div>
              <Card className="!p-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: cream, borderBottom: `1px solid ${taupeBorder}` }}>
                    <tr>
                      <SortHeader<ThKey> label="Name" k="name" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Email" k="email" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Signed up" k="signed_up" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Last active" k="last_active_at" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Frequency" k="usage_frequency" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Clients" k="clients_connected" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Digests" k="digests_received" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Discoverable" k="discoverability" {...thSort} onClick={thSort.toggle} />
                      <SortHeader<ThKey> label="Status" k="activated" {...thSort} onClick={thSort.toggle} />
                    </tr>
                  </thead>
                  <tbody>
                    {sortedTherapists.map(t => (
                      <tr key={t.user_id} onClick={() => setSelectedTherapist(t)}
                        className="cursor-pointer hover:bg-[#FAF6EF]/60" style={{ borderBottom: `1px solid ${taupeBorder}` }}>
                        <td className="px-3 py-2.5">{t.name}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: taupe }}>{t.email}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: taupe }}>{fmtDate(t.signed_up)}</td>
                        <td className="px-3 py-2.5 text-xs">{fmtRelativeExact(t.last_active_at)}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: frequencyColor(t.usage_frequency) }}>{t.usage_frequency}</td>
                        <td className="px-3 py-2.5">{t.clients_connected}</td>
                        <td className="px-3 py-2.5">{t.digests_received}</td>
                        <td className="px-3 py-2.5 text-xs capitalize" style={{ color: taupe }}>{t.discoverability || "."}</td>
                        <td className="px-3 py-2.5">
                          <StatusPill label={t.activated ? "Activated" : "Not yet"} tone={t.activated ? "green" : "amber"} />
                        </td>
                      </tr>
                    ))}
                    {sortedTherapists.length === 0 && (
                      <tr><td colSpan={9} className="px-3 py-6 text-center text-sm" style={{ color: taupe }}>No therapists yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </Card>
            </section>

            {/* ============ Client table ============ */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: taupe }}>Clients</h2>
                <button
                  onClick={() => exportCsv(`clients-${new Date().toISOString().slice(0,10)}.csv`, sortedClients as unknown as Record<string, unknown>[])}
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md hover:bg-cream"
                  style={{ border: `1px solid ${taupeBorder}`, color: forest }}
                >
                  <Download className="w-3 h-3" /> CSV
                </button>
              </div>
              <Card className="!p-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: cream, borderBottom: `1px solid ${taupeBorder}` }}>
                    <tr>
                      <SortHeader<ClKey> label="Name" k="name" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Email" k="email" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Signed up" k="signed_up" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Last active" k="last_active_at" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Frequency" k="usage_frequency" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Check-ins" k="checkins_total" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Moments" k="moments_total" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="AI chats" k="ai_conversations" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Therapist" k="therapist_connected" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Source" k="source" {...clSort} onClick={clSort.toggle} />
                      <SortHeader<ClKey> label="Status" k="activated" {...clSort} onClick={clSort.toggle} />
                    </tr>
                  </thead>
                  <tbody>
                    {sortedClients.map(c => (
                      <tr key={c.user_id} onClick={() => setSelectedClient(c)}
                        className="cursor-pointer hover:bg-[#FAF6EF]/60" style={{ borderBottom: `1px solid ${taupeBorder}` }}>
                        <td className="px-3 py-2.5">{c.name}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: taupe }}>{c.email}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: taupe }}>{fmtDate(c.signed_up)}</td>
                        <td className="px-3 py-2.5 text-xs">{fmtRelativeExact(c.last_active_at)}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: frequencyColor(c.usage_frequency) }}>{c.usage_frequency}</td>
                        <td className="px-3 py-2.5">{c.checkins_total}</td>
                        <td className="px-3 py-2.5">
                          {c.moments_total}
                          {c.moments_kinds?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {c.moments_kinds.slice(0, 3).map(k => (
                                <span key={k} className="text-[9px] px-1 py-0.5 rounded" style={{ background: "#F2EBE0", color: taupe }}>{k}</span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">{c.ai_conversations}</td>
                        <td className="px-3 py-2.5 text-xs">{c.therapist_connected ? "Yes" : "No"}</td>
                        <td className="px-3 py-2.5 text-xs capitalize" style={{ color: taupe }}>{c.source}</td>
                        <td className="px-3 py-2.5">
                          <StatusPill label={c.activated ? "Activated" : "Not yet"} tone={c.activated ? "green" : "amber"} />
                        </td>
                      </tr>
                    ))}
                    {sortedClients.length === 0 && (
                      <tr><td colSpan={11} className="px-3 py-6 text-center text-sm" style={{ color: taupe }}>No clients yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </Card>
            </section>

            {/* ============ Engagement ============ */}
            <section className="mb-12">
              <SectionHeader title="Engagement this week" insight={ins.engagement} />
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-3" style={{ color: taupe }}>Moments tapped</div>
                  {data.engagement.moments_breakdown.length === 0 ? (
                    <p className="text-xs" style={{ color: taupe }}>No Moments tapped this week.</p>
                  ) : (
                    data.engagement.moments_breakdown.map(m => {
                      const max = data.engagement.moments_breakdown[0].count;
                      return <BarRow key={m.kind} label={m.kind} value={m.count} max={max} color={forest} />;
                    })
                  )}
                </Card>
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-3" style={{ color: taupe }}>Weekly activity</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Check-ins</span><span>{data.engagement.checkins_this_week} <span className="text-xs" style={{ color: taupe }}>(vs {data.engagement.checkins_prev_week})</span></span></div>
                    <div className="flex justify-between"><span>Thera AI conversations</span><span>{data.engagement.ai_conversations_this_week}</span></div>
                    <div className="flex justify-between"><span>Before your session digests opened</span><span>{data.engagement.digests_opened_this_week}</span></div>
                    <div className="flex justify-between"><span>Focus areas updated</span><span>{data.engagement.focus_areas_updated_this_week}</span></div>
                    <div className="flex justify-between"><span>Voice notes recorded</span><span>{data.engagement.voice_notes_this_week}</span></div>
                  </div>
                </Card>
              </div>
            </section>

            {/* ============ Pairs ============ */}
            <section className="mb-12">
              <SectionHeader title="Therapist, client pairs" insight={ins.pairs} />
              <Card className="!p-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: cream, borderBottom: `1px solid ${taupeBorder}` }}>
                    <tr>
                      <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wider font-normal" style={{ color: taupe }}>Therapist</th>
                      <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wider font-normal" style={{ color: taupe }}>Client</th>
                      <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wider font-normal" style={{ color: taupe }}>Connected</th>
                      <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wider font-normal" style={{ color: taupe }}>Last check in shared</th>
                      <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wider font-normal" style={{ color: taupe }}>Last digest</th>
                      <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wider font-normal" style={{ color: taupe }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.pairs.map((p, i) => (
                      <tr key={i} style={{ borderBottom: `1px solid ${taupeBorder}` }}>
                        <td className="px-3 py-2.5">{p.therapist_name}</td>
                        <td className="px-3 py-2.5">{p.client_name}</td>
                        <td className="px-3 py-2.5 text-xs" style={{ color: taupe }}>{fmtDate(p.connected_at)}</td>
                        <td className="px-3 py-2.5 text-xs">{fmtRelativeExact(p.last_checkin_shared)}</td>
                        <td className="px-3 py-2.5 text-xs">{fmtRelativeExact(p.last_digest_at)}</td>
                        <td className="px-3 py-2.5"><StatusPill label={p.status} tone={p.status === "Active" ? "green" : "red"} /></td>
                      </tr>
                    ))}
                    {data.pairs.length === 0 && (
                      <tr><td colSpan={6} className="px-3 py-6 text-center text-sm" style={{ color: taupe }}>No connected pairs yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </Card>
            </section>

            {/* ============ Retention ============ */}
            <section className="mb-12">
              <SectionHeader title="Retention" insight={ins.retention} />
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: taupe }}>Day-7 return</div>
                  <div className="flex items-center"><Dot light={lightForRate(data.retention.day7_return.numerator, data.retention.day7_return.denominator)} />
                    <div className="text-sm">{humanRate(data.retention.day7_return.numerator, data.retention.day7_return.denominator, "users")} came back after their first week</div>
                  </div>
                </Card>
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: taupe }}>Day-30 return</div>
                  <div className="flex items-center"><Dot light={lightForRate(data.retention.day30_return.numerator, data.retention.day30_return.denominator, 0.25, 0.1)} />
                    <div className="text-sm">{humanRate(data.retention.day30_return.numerator, data.retention.day30_return.denominator, "users")} are still active after a month</div>
                  </div>
                </Card>
                <Card>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: taupe }}>Never returned</div>
                  <div className="flex items-center"><Dot light={data.retention.never_returned === 0 ? "green" : data.retention.never_returned < 5 ? "amber" : "red"} />
                    <div className="text-sm">{data.retention.never_returned} signed up and never came back</div>
                  </div>
                </Card>
              </div>
              <Card>
                <div className="text-[10px] uppercase tracking-wider mb-3" style={{ color: taupe }}>At-risk (previously active, silent 7–14 days)</div>
                {data.retention.at_risk.length === 0 ? (
                  <p className="text-xs" style={{ color: taupe }}>No at-risk users right now.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.retention.at_risk.map(u => (
                      <li key={u.user_id} className="flex items-center justify-between text-sm">
                        <span><Dot light="amber" />{u.name} <span className="text-xs" style={{ color: taupe }}>· {u.email}</span></span>
                        <span className="text-xs" style={{ color: taupe }}>last seen {fmtRelativeExact(u.last_active_at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </section>

            {/* ============ Focus areas ============ */}
            <section className="mb-12">
              <SectionHeader title="Focus areas (aggregated)" insight={ins.focus_areas} />
              <Card>
                {data.focus_areas_ranked.length === 0 ? (
                  <p className="text-xs" style={{ color: taupe }}>No focus areas selected yet.</p>
                ) : (
                  data.focus_areas_ranked.slice(0, 15).map(f => {
                    const max = data.focus_areas_ranked[0].count;
                    return <BarRow key={f.focus} label={f.focus} value={f.count} max={max} color={sage} />;
                  })
                )}
              </Card>
            </section>

            {/* ============ Action prompts ============ */}
            <section className="mb-12">
              <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium mb-3" style={{ color: taupe }}>This week, consider</h2>
              <Card>
                {data.action_prompts && data.action_prompts.length > 0 ? (
                  <ul className="space-y-3">
                    {data.action_prompts.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm" style={{ color: forest }}>
                        <span className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ background: forest }} />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm font-serif italic" style={{ color: forest, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                    Everything looks good this week. Keep going.
                  </p>
                )}
              </Card>
            </section>
          </>
        )}
      </div>

      {/* ============ Detail drawers ============ */}
      <Drawer open={!!selectedTherapist} onClose={() => setSelectedTherapist(null)} title={selectedTherapist?.name ?? ""}>
        {selectedTherapist && (
          <div className="space-y-3 text-sm">
            <div><span className="text-xs" style={{ color: taupe }}>Email</span><div>{selectedTherapist.email}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Signed up</span><div>{fmtDate(selectedTherapist.signed_up)}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Last active</span><div>{fmtRelativeExact(selectedTherapist.last_active_at)}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Usage</span><div style={{ color: frequencyColor(selectedTherapist.usage_frequency) }}>{selectedTherapist.usage_frequency}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Clients connected</span><div>{selectedTherapist.clients_connected}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Digests received</span><div>{selectedTherapist.digests_received}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Discoverability</span><div className="capitalize">{selectedTherapist.discoverability || "."}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Source</span><div className="capitalize">{selectedTherapist.source}</div></div>
            <div><StatusPill label={selectedTherapist.activated ? "Activated" : "Not activated"} tone={selectedTherapist.activated ? "green" : "amber"} /></div>
          </div>
        )}
      </Drawer>

      <Drawer open={!!selectedClient} onClose={() => setSelectedClient(null)} title={selectedClient?.name ?? ""}>
        {selectedClient && (
          <div className="space-y-3 text-sm">
            <div><span className="text-xs" style={{ color: taupe }}>Email</span><div>{selectedClient.email}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Signed up</span><div>{fmtDate(selectedClient.signed_up)}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Last active</span><div>{fmtRelativeExact(selectedClient.last_active_at)}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Usage</span><div style={{ color: frequencyColor(selectedClient.usage_frequency) }}>{selectedClient.usage_frequency}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Check-ins</span><div>{selectedClient.checkins_total}</div></div>
            <div>
              <span className="text-xs" style={{ color: taupe }}>Moments ({selectedClient.moments_total})</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedClient.moments_kinds?.map(k => (
                  <span key={k} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "#F2EBE0", color: taupe }}>{k}</span>
                ))}
              </div>
            </div>
            <div><span className="text-xs" style={{ color: taupe }}>AI conversations</span><div>{selectedClient.ai_conversations}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Therapist connected</span><div>{selectedClient.therapist_connected ? "Yes" : "No"}</div></div>
            <div><span className="text-xs" style={{ color: taupe }}>Source</span><div className="capitalize">{selectedClient.source}</div></div>
            <div><StatusPill label={selectedClient.activated ? "Activated" : "Not activated"} tone={selectedClient.activated ? "green" : "amber"} /></div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
