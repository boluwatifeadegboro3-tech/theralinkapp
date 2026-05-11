import { useEffect, useMemo, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { ArrowUpDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

const FOUNDER_EMAIL = "boluwatifeadegboro3@gmail.com";

type TherapistRow = {
  user_id: string;
  name: string | null;
  email: string | null;
  signed_up: string | null;
  onboarding_complete: boolean | null;
  clients_invited: number;
  last_active_at: string | null;
  status: "active" | "stuck" | "cold";
};

type ClientRow = {
  user_id: string | null;
  name: string | null;
  email: string | null;
  therapist_name: string | null;
  onboarding_complete: boolean | null;
  checkins_total: number;
  last_checkin_at: string | null;
  invite_accepted: boolean;
  status: "active" | "stuck" | "cold";
};

type FunnelStep = { step: string; count: number };

type Data = {
  generated_at: string;
  headline: { total_signed_up: number; active_this_week: number };
  therapists_summary: { active_this_week: number };
  clients_summary: { clients_checking_in_this_week: number };
  funnel: FunnelStep[];
  therapists: TherapistRow[];
  clients: ClientRow[];
};

// Palette
const cream = "#FAF6EF";
const taupe = "#8B7E6E";
const taupeBorder = "#E4DDD0";
const forest = "#1F3A2E";
const amber = "#B8862F";
const terracotta = "#B85A3E";

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "2-digit" });
}

function fmtRelative(iso: string | null): string {
  if (!iso) return "Never";
  const diffDay = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (diffDay <= 0) return "Today";
  if (diffDay === 1) return "Yesterday";
  if (diffDay < 30) return `${diffDay}d ago`;
  return fmtDate(iso);
}

function StatusPill({ status }: { status: "active" | "stuck" | "cold" }) {
  const styles = {
    active: { color: forest, bg: "#E6EFE7" },
    stuck: { color: amber, bg: "#FBF1DD" },
    cold: { color: terracotta, bg: "#F6E2DA" },
  }[status];
  return (
    <span
      className="inline-block px-2 py-0.5 text-[11px] tracking-wide font-medium rounded-sm"
      style={{ color: styles.color, background: styles.bg }}
    >
      {status[0].toUpperCase() + status.slice(1)}
    </span>
  );
}

type SortDir = "asc" | "desc";

function useSort<T, K extends string>(initial: K, initialDir: SortDir = "desc") {
  const [key, setKey] = useState<K>(initial);
  const [dir, setDir] = useState<SortDir>(initialDir);
  const toggle = (k: K) => {
    if (k === key) setDir(dir === "asc" ? "desc" : "asc");
    else { setKey(k); setDir("desc"); }
  };
  return { key, dir, toggle };
}

function SortHeader<K extends string>({
  label, k, current, dir, onClick,
}: { label: string; k: K; current: K; dir: SortDir; onClick: (k: K) => void }) {
  const active = k === current;
  return (
    <th className="text-left px-4 py-2 font-normal text-[11px] tracking-wider uppercase select-none" style={{ color: taupe }}>
      <button
        type="button"
        onClick={() => onClick(k)}
        className="inline-flex items-center gap-1 hover:text-foreground"
        style={{ color: active ? forest : taupe }}
      >
        {label}
        <ArrowUpDown className="h-3 w-3" style={{ opacity: active ? 1 : 0.4 }} />
        {active && <span className="text-[9px]">{dir === "asc" ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
}

function cmp(a: any, b: any, dir: SortDir): number {
  // Nulls go last
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  let r: number;
  if (typeof a === "number" && typeof b === "number") r = a - b;
  else if (typeof a === "boolean" && typeof b === "boolean") r = (a === b ? 0 : a ? -1 : 1);
  else {
    // Try date parse
    const da = Date.parse(String(a));
    const db = Date.parse(String(b));
    if (!Number.isNaN(da) && !Number.isNaN(db)) r = da - db;
    else r = String(a).localeCompare(String(b));
  }
  return dir === "asc" ? r : -r;
}

type ThKey = "status" | "name" | "signed_up" | "onboarding_complete" | "clients_invited" | "last_active_at";
type ClKey = "status" | "name" | "therapist_name" | "onboarding_complete" | "checkins_total" | "last_checkin_at";

export default function Founder() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const thSort = useSort<TherapistRow, ThKey>("last_active_at", "desc");
  const clSort = useSort<ClientRow, ClKey>("last_checkin_at", "desc");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: result, error: rpcError } = await supabase.rpc("founder_dashboard_data" as never);
    if (rpcError) setError(rpcError.message);
    else setData(result as unknown as Data);
    setLoading(false);
  }, []);

  useEffect(() => {
    document.title = "Founder";
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex,nofollow");
    fetchData();
  }, [fetchData]);

  const therapists = data?.therapists ?? [];
  const clients = data?.clients ?? [];

  const sortedTherapists = useMemo(() => {
    const arr = [...therapists];
    arr.sort((a, b) => cmp((a as any)[thSort.key], (b as any)[thSort.key], thSort.dir));
    return arr;
  }, [therapists, thSort.key, thSort.dir]);

  const sortedClients = useMemo(() => {
    const arr = [...clients];
    arr.sort((a, b) => cmp((a as any)[clSort.key], (b as any)[clSort.key], clSort.dir));
    return arr;
  }, [clients, clSort.key, clSort.dir]);

  // Active users this week = therapists active in last 7d + distinct clients
  // who checked in this week. Both already require onboarding to be counted.
  const activeUsers = useMemo(() => {
    if (!data) return null;
    return (data.therapists_summary?.active_this_week ?? 0) + (data.clients_summary?.clients_checking_in_this_week ?? 0);
  }, [data]);

  if (authLoading) return null;
  if (!user || user.email?.toLowerCase() !== FOUNDER_EMAIL) {
    return <Navigate to="/" replace />;
  }

  const funnel = data?.funnel ?? [];
  const funnelTop = funnel[0]?.count ?? 0;

  return (
    <div className="min-h-screen font-sans" style={{ background: cream, color: forest }}>
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Top bar — minimal */}
        <div className="flex items-baseline justify-between gap-6 mb-10">
          <h1 className="font-serif text-2xl" style={{ color: forest }}>Theralink · Founder</h1>
          <button
            onClick={fetchData}
            disabled={loading}
            className="text-xs underline-offset-2 hover:underline"
            style={{ color: taupe }}
          >
            {loading ? "Refreshing…" : "↻ Refresh"}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded text-sm" style={{ border: `1px solid ${terracotta}`, color: terracotta }}>
            {error}
          </div>
        )}

        {/* 1. Big number */}
        <div className="mb-14">
          <div className="text-[11px] tracking-[0.18em] uppercase mb-3" style={{ color: taupe }}>
            Active users this week
          </div>
          <div className="font-serif" style={{ color: forest, fontSize: "96px", lineHeight: 1 }}>
            {activeUsers ?? "—"}
          </div>
          <p className="mt-3 text-sm max-w-xl" style={{ color: taupe }}>
            Signed up, completed onboarding, and did at least one action in the last 7 days.
          </p>
        </div>

        {/* 2. Funnel */}
        <h2 className="font-serif text-xl mb-4" style={{ color: forest }}>Funnel</h2>
        <div className="rounded-md overflow-hidden mb-14" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#F4EFE5" }}>
                <th className="text-left px-4 py-2 font-normal text-[11px] tracking-wider uppercase" style={{ color: taupe }}>Stage</th>
                <th className="text-right px-4 py-2 font-normal text-[11px] tracking-wider uppercase" style={{ color: taupe }}>Count</th>
                <th className="text-right px-4 py-2 font-normal text-[11px] tracking-wider uppercase" style={{ color: taupe }}>Retained</th>
                <th className="text-right px-4 py-2 font-normal text-[11px] tracking-wider uppercase" style={{ color: taupe }}>Drop-off</th>
              </tr>
            </thead>
            <tbody>
              {funnel.map((f, i, arr) => {
                const prev = i === 0 ? f.count : arr[i - 1].count;
                const pct = funnelTop > 0 ? Math.round((f.count / funnelTop) * 100) : 0;
                const dropoff = i === 0 ? 0 : prev - f.count;
                return (
                  <tr key={f.step} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                    <td className="px-4 py-3" style={{ color: forest }}>{i + 1}. {f.step}</td>
                    <td className="px-4 py-3 text-right font-serif" style={{ color: forest, fontSize: "16px" }}>{f.count}</td>
                    <td className="px-4 py-3 text-right" style={{ color: taupe }}>{pct}%</td>
                    <td className="px-4 py-3 text-right" style={{ color: dropoff > 0 ? terracotta : taupe }}>
                      {i === 0 ? "—" : dropoff === 0 ? "0" : `−${dropoff}`}
                    </td>
                  </tr>
                );
              })}
              {funnel.length === 0 && !loading && (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-sm" style={{ color: taupe }}>No funnel data.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 3. Therapists table */}
        <h2 className="font-serif text-xl mb-4" style={{ color: forest }}>
          Therapists <span className="text-sm font-sans" style={{ color: taupe }}>· {therapists.length}</span>
        </h2>
        <div className="rounded-md overflow-x-auto mb-14" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr style={{ background: "#F4EFE5" }}>
                <SortHeader label="Status"        k="status"              current={thSort.key} dir={thSort.dir} onClick={thSort.toggle} />
                <SortHeader label="Name"          k="name"                current={thSort.key} dir={thSort.dir} onClick={thSort.toggle} />
                <SortHeader label="Signed up"     k="signed_up"           current={thSort.key} dir={thSort.dir} onClick={thSort.toggle} />
                <SortHeader label="Onboarded"     k="onboarding_complete" current={thSort.key} dir={thSort.dir} onClick={thSort.toggle} />
                <SortHeader label="Clients"       k="clients_invited"     current={thSort.key} dir={thSort.dir} onClick={thSort.toggle} />
                <SortHeader label="Last activity" k="last_active_at"      current={thSort.key} dir={thSort.dir} onClick={thSort.toggle} />
              </tr>
            </thead>
            <tbody>
              {sortedTherapists.map((t) => (
                <tr key={t.user_id} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                  <td className="px-4 py-3"><StatusPill status={t.status} /></td>
                  <td className="px-4 py-3">
                    <div style={{ color: forest }}>{t.name || "—"}</div>
                    <div className="text-xs" style={{ color: taupe }}>{t.email || "—"}</div>
                  </td>
                  <td className="px-4 py-3" style={{ color: taupe }}>{fmtDate(t.signed_up)}</td>
                  <td className="px-4 py-3" style={{ color: t.onboarding_complete ? forest : terracotta }}>
                    {t.onboarding_complete ? "✓" : "—"}
                  </td>
                  <td className="px-4 py-3 font-serif" style={{ color: t.clients_invited > 0 ? forest : terracotta }}>
                    {t.clients_invited}
                  </td>
                  <td className="px-4 py-3" style={{ color: t.status === "active" ? forest : t.status === "cold" ? terracotta : amber }}>
                    {fmtRelative(t.last_active_at)}
                  </td>
                </tr>
              ))}
              {!loading && sortedTherapists.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-sm" style={{ color: taupe }}>No therapists yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Clients table */}
        <h2 className="font-serif text-xl mb-4" style={{ color: forest }}>
          Clients <span className="text-sm font-sans" style={{ color: taupe }}>· {clients.length}</span>
        </h2>
        <div className="rounded-md overflow-x-auto" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr style={{ background: "#F4EFE5" }}>
                <SortHeader label="Status"         k="status"              current={clSort.key} dir={clSort.dir} onClick={clSort.toggle} />
                <SortHeader label="Name"           k="name"                current={clSort.key} dir={clSort.dir} onClick={clSort.toggle} />
                <SortHeader label="Therapist"      k="therapist_name"      current={clSort.key} dir={clSort.dir} onClick={clSort.toggle} />
                <SortHeader label="Onboarded"      k="onboarding_complete" current={clSort.key} dir={clSort.dir} onClick={clSort.toggle} />
                <SortHeader label="Check-ins"      k="checkins_total"      current={clSort.key} dir={clSort.dir} onClick={clSort.toggle} />
                <SortHeader label="Last check-in"  k="last_checkin_at"     current={clSort.key} dir={clSort.dir} onClick={clSort.toggle} />
              </tr>
            </thead>
            <tbody>
              {sortedClients.map((c, i) => (
                <tr key={(c.user_id ?? `pending-${i}`)} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                  <td className="px-4 py-3"><StatusPill status={c.status} /></td>
                  <td className="px-4 py-3">
                    <div style={{ color: forest }}>{c.name || "—"}</div>
                    {c.email && <div className="text-xs" style={{ color: taupe }}>{c.email}</div>}
                  </td>
                  <td className="px-4 py-3" style={{ color: taupe }}>{c.therapist_name || "—"}</td>
                  <td className="px-4 py-3" style={{ color: c.onboarding_complete ? forest : taupe }}>
                    {c.onboarding_complete == null ? "—" : c.onboarding_complete ? "✓" : "—"}
                  </td>
                  <td className="px-4 py-3 font-serif" style={{ color: c.checkins_total > 0 ? forest : taupe }}>
                    {c.checkins_total}
                  </td>
                  <td className="px-4 py-3" style={{ color: c.status === "active" ? forest : c.status === "cold" ? terracotta : amber }}>
                    {fmtRelative(c.last_checkin_at)}
                  </td>
                </tr>
              ))}
              {!loading && sortedClients.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-sm" style={{ color: taupe }}>No clients yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
