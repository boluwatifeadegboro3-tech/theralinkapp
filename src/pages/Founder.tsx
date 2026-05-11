import { useEffect, useMemo, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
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
  therapists_summary: {
    signed_up: number;
    completed_onboarding: number;
    stuck_mid_flow: number;
    invited_a_client: number;
    active_this_week: number;
  };
  clients_summary: {
    invited: number;
    invited_by_therapists: number;
    completed_onboarding: number;
    invites_unaccepted: number;
    checkins_this_week: number;
    clients_checking_in_this_week: number;
    digests_viewed_this_week: number;
  };
  funnel: FunnelStep[];
  therapists: TherapistRow[];
  clients: ClientRow[];
};

const cream = "#FAF6EF";
const taupe = "#8B7E6E";
const taupeBorder = "#E4DDD0";
const forest = "#1F3A2E";
const amber = "#B8862F";
const terracotta = "#B85A3E";

function formatDateShort(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
}

function formatRelative(iso: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  if (diffMin < 60) return diffMin <= 1 ? "Just now" : `${diffMin}m ago`;
  if (diffHr < 24) {
    return `Today, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  }
  if (diffDay === 1) {
    return `Yesterday, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return `${diffDay} days ago`;
}

function StatusPill({ status }: { status: "active" | "stuck" | "cold" }) {
  const styles = {
    active: { color: forest, bg: "#E6EFE7" },
    stuck: { color: amber, bg: "#FBF1DD" },
    cold: { color: terracotta, bg: "#F6E2DA" },
  }[status];
  const label = status[0].toUpperCase() + status.slice(1);
  return (
    <span
      className="inline-block px-2 py-0.5 text-[11px] tracking-wide font-medium rounded-sm"
      style={{ color: styles.color, background: styles.bg }}
    >
      {label}
    </span>
  );
}

function StatCard({
  label,
  big,
  small,
  caption,
  captionTone,
}: {
  label: string;
  big: string | number;
  small?: string;
  caption?: string;
  captionTone?: "neutral" | "warn" | "ok";
}) {
  const tone =
    captionTone === "warn" ? amber : captionTone === "ok" ? forest : taupe;
  return (
    <div
      className="rounded-md p-5"
      style={{ border: `1px solid ${taupeBorder}` }}
    >
      <div
        className="text-[11px] tracking-[0.14em] uppercase mb-3"
        style={{ color: taupe }}
      >
        {label}
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className="font-serif"
          style={{ color: forest, fontSize: "44px", lineHeight: 1 }}
        >
          {big}
        </span>
        {small && (
          <span className="font-serif text-sm" style={{ color: taupe }}>
            {small}
          </span>
        )}
      </div>
      {caption && (
        <div className="mt-3 text-sm" style={{ color: tone }}>
          {caption}
        </div>
      )}
    </div>
  );
}

export default function Founder() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const [thTab, setThTab] = useState<"all" | "active" | "stuck" | "cold">("all");
  const [thSearch, setThSearch] = useState("");
  const [clTab, setClTab] = useState<"all" | "active" | "stuck" | "never">("all");
  const [clSearch, setClSearch] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: result, error: rpcError } = await supabase.rpc(
      "founder_dashboard_data" as never,
    );
    if (rpcError) setError(rpcError.message);
    else setData(result as unknown as Data);
    setLastRefreshed(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    document.title = "Founder view";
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

  const filteredTherapists = useMemo(() => {
    const q = thSearch.trim().toLowerCase();
    return therapists.filter((t) => {
      if (thTab !== "all" && t.status !== thTab) return false;
      if (!q) return true;
      return (
        (t.name?.toLowerCase().includes(q) ?? false) ||
        (t.email?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [therapists, thTab, thSearch]);

  const filteredClients = useMemo(() => {
    const q = clSearch.trim().toLowerCase();
    return clients.filter((c) => {
      if (clTab === "active" && c.status !== "active") return false;
      if (clTab === "stuck" && c.status !== "stuck") return false;
      if (clTab === "never" && c.invite_accepted) return false;
      if (!q) return true;
      return (
        (c.name?.toLowerCase().includes(q) ?? false) ||
        (c.email?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [clients, clTab, clSearch]);

  if (authLoading) return null;
  if (!user || user.email?.toLowerCase() !== FOUNDER_EMAIL) {
    return <Navigate to="/" replace />;
  }

  const thCounts = {
    all: therapists.length,
    active: therapists.filter((t) => t.status === "active").length,
    stuck: therapists.filter((t) => t.status === "stuck").length,
    cold: therapists.filter((t) => t.status === "cold").length,
  };
  const clCounts = {
    all: clients.length,
    active: clients.filter((c) => c.status === "active").length,
    stuck: clients.filter((c) => c.status === "stuck").length,
    never: clients.filter((c) => !c.invite_accepted).length,
  };

  const headline = data?.headline;
  const ts = data?.therapists_summary;
  const cs = data?.clients_summary;
  const funnelTop = data?.funnel?.[0]?.count ?? 0;

  return (
    <div className="min-h-screen font-sans" style={{ background: cream, color: forest }}>
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-6 mb-2">
          <h1 className="font-serif text-3xl sm:text-4xl" style={{ color: forest }}>
            Theralink — Founder View
          </h1>
          <div className="text-right text-xs" style={{ color: taupe }}>
            <div className="inline-flex items-center gap-2">
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ background: forest }}
                aria-hidden
              />
              <span style={{ color: forest }}>Live data</span>
              <span>·</span>
              <span>
                Last refreshed{" "}
                {lastRefreshed.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="mt-1 underline-offset-2 hover:underline"
              style={{ color: forest }}
            >
              ↻ {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>
        <p className="text-sm" style={{ color: taupe }}>
          Private dashboard. Visible only to you.
        </p>
        <hr className="my-6" style={{ borderColor: taupeBorder }} />

        {error && (
          <div
            className="mb-6 p-4 rounded text-sm"
            style={{ border: `1px solid ${terracotta}`, color: terracotta }}
          >
            {error}
          </div>
        )}

        {/* Headline + funnel callout */}
        <div className="grid md:grid-cols-3 gap-8 mb-10">
          <div className="md:col-span-2">
            <div className="text-[11px] tracking-[0.14em] uppercase mb-3" style={{ color: taupe }}>
              Real active users this week
            </div>
            <div className="flex items-baseline gap-3">
              <span className="font-serif" style={{ color: forest, fontSize: "64px", lineHeight: 1 }}>
                {headline?.active_this_week ?? "—"}
              </span>
              <span className="font-serif text-xl" style={{ color: taupe }}>
                / {headline?.total_signed_up ?? "—"} signed up
              </span>
            </div>
            <p className="mt-3 text-sm max-w-md" style={{ color: taupe }}>
              Active = signed up, completed onboarding, and did at least one meaningful action in
              the last 7 days.
            </p>
          </div>
          <div className="md:text-right">
            <div className="font-serif italic text-2xl" style={{ color: forest }}>
              ○ Funnel is leaking.
            </div>
            <p className="mt-2 font-serif italic text-sm" style={{ color: taupe }}>
              Look at the funnel below.
            </p>
          </div>
        </div>

        {/* Status key */}
        <div
          className="rounded-md p-5 mb-12"
          style={{ border: `1px solid ${taupeBorder}` }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm" style={{ color: forest }}>
            <div className="text-[11px] tracking-[0.14em] uppercase" style={{ color: taupe }}>
              Status key
            </div>
            <div>Active — used in last 7 days</div>
            <div>Stuck — signed up, no meaningful action</div>
            <div>Cold — no activity in 14+ days</div>
          </div>
        </div>

        {/* Therapists section */}
        <h2 className="font-serif text-2xl mb-1" style={{ color: forest }}>
          Therapists
        </h2>
        <p className="text-sm mb-6" style={{ color: taupe }}>
          {ts?.signed_up ?? 0} therapists touched the platform.
        </p>
        <div className="grid sm:grid-cols-2 gap-4 mb-12">
          <StatCard label="Signed up" big={ts?.signed_up ?? "—"} caption="All time" />
          <StatCard
            label="Completed onboarding"
            big={ts?.completed_onboarding ?? "—"}
            small={`/ ${ts?.signed_up ?? 0}`}
            caption={ts && ts.stuck_mid_flow > 0 ? `${ts.stuck_mid_flow} stuck mid-flow` : "All onboarded"}
            captionTone={ts && ts.stuck_mid_flow > 0 ? "warn" : "ok"}
          />
          <StatCard
            label="Invited a client"
            big={ts?.invited_a_client ?? "—"}
            small={`/ ${ts?.signed_up ?? 0}`}
            caption={
              ts && ts.signed_up > 0
                ? `Only ${Math.round((ts.invited_a_client / ts.signed_up) * 100)}% activated`
                : "—"
            }
            captionTone="warn"
          />
          <StatCard
            label="Active this week"
            big={ts?.active_this_week ?? "—"}
            small={`/ ${ts?.signed_up ?? 0}`}
            caption="Logged in past 7 days"
            captionTone="ok"
          />
        </div>

        {/* Clients section */}
        <h2 className="font-serif text-2xl mb-1" style={{ color: forest }}>
          Clients
        </h2>
        <p className="text-sm mb-6" style={{ color: taupe }}>
          What's actually happening on the client side.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <StatCard
            label="Invited"
            big={cs?.invited ?? "—"}
            caption={`By ${cs?.invited_by_therapists ?? 0} therapists`}
          />
          <StatCard
            label="Completed onboarding"
            big={cs?.completed_onboarding ?? "—"}
            small={`/ ${cs?.invited ?? 0}`}
            caption={
              cs && cs.invites_unaccepted > 0
                ? `${cs.invites_unaccepted} invites unaccepted`
                : "All accepted"
            }
            captionTone={cs && cs.invites_unaccepted > 0 ? "warn" : "ok"}
          />
          <StatCard
            label="Check-ins this week"
            big={cs?.checkins_this_week ?? "—"}
            caption={`Across ${cs?.clients_checking_in_this_week ?? 0} clients`}
          />
          <StatCard
            label="Digests viewed"
            big={cs?.digests_viewed_this_week ?? "—"}
            caption="By therapists this week"
          />
        </div>

        {/* Funnel */}
        <h2 className="font-serif text-2xl mb-1" style={{ color: forest }}>
          The funnel — where people are dropping off
        </h2>
        <p className="text-sm mb-4" style={{ color: taupe }}>
          Each step shows how many therapists made it through.
        </p>
        <div
          className="rounded-md mb-12 overflow-hidden"
          style={{ border: `1px solid ${taupeBorder}` }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#F4EFE5", color: taupe }}>
                <th className="text-left px-4 py-2 font-normal text-[11px] tracking-wider uppercase">Step</th>
                <th className="text-right px-4 py-2 font-normal text-[11px] tracking-wider uppercase">Count</th>
                <th className="text-right px-4 py-2 font-normal text-[11px] tracking-wider uppercase">%</th>
                <th className="text-right px-4 py-2 font-normal text-[11px] tracking-wider uppercase">Lost</th>
              </tr>
            </thead>
            <tbody>
              {(data?.funnel ?? []).map((f, i, arr) => {
                const prev = i === 0 ? funnelTop : arr[i - 1].count;
                const pct = funnelTop > 0 ? Math.round((f.count / funnelTop) * 100) : 0;
                const lost = i === 0 ? null : f.count - prev;
                return (
                  <tr key={f.step} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                    <td className="px-4 py-3" style={{ color: forest }}>{f.step}</td>
                    <td className="px-4 py-3 text-right font-serif" style={{ color: forest }}>{f.count}</td>
                    <td className="px-4 py-3 text-right" style={{ color: taupe }}>{pct}%</td>
                    <td className="px-4 py-3 text-right" style={{ color: lost && lost < 0 ? terracotta : taupe }}>
                      {lost === null ? "–" : lost === 0 ? "–" : `${lost} lost`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* All therapists table */}
        <h2 className="font-serif text-2xl mb-1" style={{ color: forest }}>
          All therapists
        </h2>
        <p className="text-sm mb-4" style={{ color: taupe }}>
          Sorted by last activity. Stuck and cold accounts at the bottom — those are who to message tomorrow.
        </p>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {(["all", "active", "stuck", "cold"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setThTab(tab)}
              className="px-3 py-1 text-xs rounded-sm"
              style={{
                border: `1px solid ${taupeBorder}`,
                background: thTab === tab ? forest : "transparent",
                color: thTab === tab ? cream : forest,
              }}
            >
              {tab[0].toUpperCase() + tab.slice(1)} ({thCounts[tab]})
            </button>
          ))}
          <input
            type="search"
            placeholder="Search by name or email…"
            value={thSearch}
            onChange={(e) => setThSearch(e.target.value)}
            className="ml-auto px-3 py-1 text-xs rounded-sm bg-transparent"
            style={{ border: `1px solid ${taupeBorder}`, color: forest }}
          />
        </div>
        <div className="rounded-md overflow-x-auto mb-12" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr style={{ background: "#F4EFE5", color: taupe }}>
                {["Status", "Therapist", "Signed up", "Onboarding", "Clients invited", "Last login"].map((h) => (
                  <th key={h} className="text-left px-4 py-2 font-normal text-[11px] tracking-wider uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTherapists.map((t) => (
                <tr key={t.user_id} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                  <td className="px-4 py-3"><StatusPill status={t.status} /></td>
                  <td className="px-4 py-3">
                    <div style={{ color: forest }}>{t.name || "—"}</div>
                    <div className="text-xs" style={{ color: taupe }}>{t.email || "—"}</div>
                  </td>
                  <td className="px-4 py-3" style={{ color: taupe }}>{formatDateShort(t.signed_up)}</td>
                  <td className="px-4 py-3" style={{ color: t.onboarding_complete ? forest : terracotta }}>
                    {t.onboarding_complete ? "Complete" : "Incomplete"}
                  </td>
                  <td className="px-4 py-3 font-serif" style={{ color: t.clients_invited > 0 ? forest : terracotta }}>
                    {t.clients_invited}
                  </td>
                  <td className="px-4 py-3" style={{ color: t.status === "active" ? forest : t.status === "cold" ? terracotta : amber }}>
                    {formatRelative(t.last_active_at)}
                  </td>
                </tr>
              ))}
              {!loading && filteredTherapists.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-sm" style={{ color: taupe }}>No therapists match.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* All clients table */}
        <h2 className="font-serif text-2xl mb-1" style={{ color: forest }}>
          All clients
        </h2>
        <p className="text-sm mb-4" style={{ color: taupe }}>
          Clients invited by therapists. Sorted by last check-in.
        </p>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {([
            ["all", "All"],
            ["active", "Active"],
            ["stuck", "Stuck"],
            ["never", "Never accepted"],
          ] as const).map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setClTab(tab)}
              className="px-3 py-1 text-xs rounded-sm"
              style={{
                border: `1px solid ${taupeBorder}`,
                background: clTab === tab ? forest : "transparent",
                color: clTab === tab ? cream : forest,
              }}
            >
              {label} ({clCounts[tab]})
            </button>
          ))}
          <input
            type="search"
            placeholder="Search clients…"
            value={clSearch}
            onChange={(e) => setClSearch(e.target.value)}
            className="ml-auto px-3 py-1 text-xs rounded-sm bg-transparent"
            style={{ border: `1px solid ${taupeBorder}`, color: forest }}
          />
        </div>
        <div className="rounded-md overflow-x-auto" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr style={{ background: "#F4EFE5", color: taupe }}>
                {["Status", "Client", "Therapist", "Onboarding", "Check-ins", "Last check-in"].map((h) => (
                  <th key={h} className="text-left px-4 py-2 font-normal text-[11px] tracking-wider uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((c, i) => (
                <tr key={(c.user_id ?? "pending") + i} style={{ borderTop: `1px solid ${taupeBorder}` }}>
                  <td className="px-4 py-3"><StatusPill status={c.status} /></td>
                  <td className="px-4 py-3">
                    <div style={{ color: forest }}>{c.name || "—"}</div>
                    <div className="text-xs" style={{ color: taupe }}>{c.email || "—"}</div>
                  </td>
                  <td className="px-4 py-3" style={{ color: taupe }}>{c.therapist_name || "—"}</td>
                  <td className="px-4 py-3" style={{ color: c.invite_accepted ? (c.onboarding_complete ? forest : amber) : terracotta }}>
                    {c.invite_accepted ? (c.onboarding_complete ? "Complete" : "Incomplete") : "Not accepted"}
                  </td>
                  <td className="px-4 py-3 font-serif" style={{ color: c.checkins_total > 0 ? forest : terracotta }}>
                    {c.checkins_total}
                  </td>
                  <td className="px-4 py-3" style={{ color: c.last_checkin_at ? forest : amber }}>
                    {c.last_checkin_at ? formatRelative(c.last_checkin_at) : c.invite_accepted ? "Never" : "—"}
                  </td>
                </tr>
              ))}
              {!loading && filteredClients.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-sm" style={{ color: taupe }}>No clients match.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-12 text-center text-xs" style={{ color: taupe }}>
          {data && `Generated ${new Date(data.generated_at).toLocaleString("en-GB")}`}
        </div>
      </div>
    </div>
  );
}
