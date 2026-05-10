import { useEffect, useMemo, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

const FOUNDER_EMAIL = "boluwatifeadegboro3@gmail.com";

type Therapist = {
  id: string;
  email: string | null;
  full_name: string | null;
  signup_date: string | null;
  onboarded: boolean | null;
  clients_invited: number;
  last_active_at: string | null;
};

type Client = {
  id: string;
  email: string | null;
  full_name: string | null;
  therapist_email: string | null;
  signup_date: string | null;
  onboarding_completed: boolean | null;
  total_checkins: number;
  last_checkin: string | null;
  last_active_at: string | null;
};

type Stats = {
  therapists_total: number;
  therapists_onboarded: number;
  therapists_with_clients: number;
  therapists_active_7d: number;
  clients_invited_total: number;
  clients_onboarded: number;
  clients_with_checkin: number;
  checkins_this_week: number;
  session_digests_viewed_week: number;
};

type Payload = {
  stats: Stats;
  therapists: Therapist[];
  clients: Client[];
  generated_at: string;
};

const STAT_LABELS: { key: keyof Stats; label: string }[] = [
  { key: "therapists_total", label: "Therapists signed up" },
  { key: "therapists_onboarded", label: "Therapists onboarded" },
  { key: "therapists_with_clients", label: "Therapists w/ ≥1 client" },
  { key: "therapists_active_7d", label: "Therapists active 7d" },
  { key: "clients_invited_total", label: "Clients invited (total)" },
  { key: "clients_onboarded", label: "Clients onboarded" },
  { key: "clients_with_checkin", label: "Clients w/ ≥1 check-in" },
  { key: "checkins_this_week", label: "Check-ins this week" },
  { key: "session_digests_viewed_week", label: "Digests viewed 7d" },
];

function fmtDate(s: string | null | undefined) {
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toISOString().slice(0, 10) + " " + d.toISOString().slice(11, 16);
}

function compare(a: unknown, b: unknown) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

function SortableTable<T extends Record<string, unknown>>({
  rows,
  columns,
  defaultSort,
}: {
  rows: T[];
  columns: { key: keyof T; label: string; render?: (v: T) => React.ReactNode }[];
  defaultSort: { key: keyof T; dir: "asc" | "desc" };
}) {
  const [sort, setSort] = useState(defaultSort);
  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const r = compare(a[sort.key], b[sort.key]);
      return sort.dir === "asc" ? r : -r;
    });
    return copy;
  }, [rows, sort]);

  return (
    <div className="overflow-x-auto border border-gray-300">
      <table className="w-full text-sm border-collapse">
        <thead className="bg-gray-100 sticky top-0">
          <tr>
            {columns.map((c) => {
              const active = sort.key === c.key;
              return (
                <th
                  key={String(c.key)}
                  onClick={() =>
                    setSort((s) =>
                      s.key === c.key
                        ? { key: c.key, dir: s.dir === "asc" ? "desc" : "asc" }
                        : { key: c.key, dir: "desc" }
                    )
                  }
                  className="text-left font-semibold px-3 py-2 border-b border-gray-300 cursor-pointer select-none whitespace-nowrap"
                >
                  {c.label}
                  {active ? (sort.dir === "asc" ? " ▲" : " ▼") : ""}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={i} className="odd:bg-white even:bg-gray-50">
              {columns.map((c) => (
                <td key={String(c.key)} className="px-3 py-2 border-b border-gray-200 align-top whitespace-nowrap">
                  {c.render ? c.render(row) : (row[c.key] as React.ReactNode) ?? "—"}
                </td>
              ))}
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-6 text-center text-gray-500">
                No rows
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function Founder() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshed, setRefreshed] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: res, error: err } = await supabase.rpc("founder_dashboard_data");
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    setData(res as unknown as Payload);
    setRefreshed(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user?.email?.toLowerCase() === FOUNDER_EMAIL) {
      fetchData();
    }
  }, [user, fetchData]);

  useEffect(() => {
    // noindex
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex,nofollow";
    document.head.appendChild(m);
    const prevTitle = document.title;
    document.title = "Founder · TheraLink";
    return () => {
      document.head.removeChild(m);
      document.title = prevTitle;
    };
  }, []);

  if (authLoading) {
    return <div className="p-10 text-gray-700 font-mono text-sm">Loading…</div>;
  }
  if (!user || user.email?.toLowerCase() !== FOUNDER_EMAIL) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <header className="flex items-center justify-between border-b border-gray-300 pb-4">
          <div>
            <h1 className="text-2xl font-bold">TheraLink · Founder view</h1>
            <p className="text-sm text-gray-600">Private dashboard · read-only</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-600">
              Last refreshed: {refreshed ? refreshed.toLocaleString() : "—"}
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="mt-1 px-3 py-1 border border-gray-400 bg-gray-100 hover:bg-gray-200 text-sm disabled:opacity-50"
            >
              {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </header>

        {error && (
          <div className="border border-red-400 bg-red-50 text-red-800 p-3 text-sm">
            Error: {error}
          </div>
        )}

        {/* Stats grid */}
        <section className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {STAT_LABELS.map(({ key, label }) => (
            <div key={key} className="border border-gray-300 p-4 bg-white">
              <div className="text-4xl font-bold tabular-nums">
                {data ? data.stats[key] : "—"}
              </div>
              <div className="text-xs text-gray-600 mt-1 uppercase tracking-wide">{label}</div>
            </div>
          ))}
        </section>

        {/* Therapists */}
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">
            Therapists {data ? `(${data.therapists.length})` : ""}
          </h2>
          <SortableTable<Therapist>
            rows={data?.therapists ?? []}
            defaultSort={{ key: "last_active_at", dir: "desc" }}
            columns={[
              { key: "email", label: "Email" },
              { key: "full_name", label: "Name" },
              { key: "signup_date", label: "Signed up", render: (r) => fmtDate(r.signup_date) },
              {
                key: "onboarded",
                label: "Onboarded",
                render: (r) => (r.onboarded ? "✅" : "—"),
              },
              { key: "clients_invited", label: "Clients invited" },
              {
                key: "last_active_at",
                label: "Last active",
                render: (r) => fmtDate(r.last_active_at),
              },
            ]}
          />
        </section>

        {/* Clients */}
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">
            Clients {data ? `(${data.clients.length})` : ""}
          </h2>
          <SortableTable<Client>
            rows={data?.clients ?? []}
            defaultSort={{ key: "last_checkin", dir: "desc" }}
            columns={[
              { key: "email", label: "Email" },
              { key: "full_name", label: "Name" },
              { key: "therapist_email", label: "Therapist" },
              { key: "signup_date", label: "Signed up", render: (r) => fmtDate(r.signup_date) },
              {
                key: "onboarding_completed",
                label: "Onboarded",
                render: (r) => (r.onboarding_completed ? "✅" : "—"),
              },
              { key: "total_checkins", label: "Check-ins" },
              {
                key: "last_checkin",
                label: "Last check-in",
                render: (r) => fmtDate(r.last_checkin),
              },
              {
                key: "last_active_at",
                label: "Last active",
                render: (r) => fmtDate(r.last_active_at),
              },
            ]}
          />
        </section>

        <footer className="text-xs text-gray-500 pt-4 border-t border-gray-200">
          Generated at: {data?.generated_at ? new Date(data.generated_at).toLocaleString() : "—"}
        </footer>
      </div>
    </div>
  );
}
