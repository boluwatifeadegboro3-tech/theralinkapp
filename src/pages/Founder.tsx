import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { ArrowUpDown, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useBackOverride } from "@/lib/backOverride";
import { useLoadAttempt } from "@/hooks/useLoadAttempt";
import { useSay } from "@/i18n/plain";
import { fmtRelativeExact, fmtDate, humanRate, type Light } from "@/lib/founder/formatters";
import { exportCsv } from "@/lib/founder/exportCsv";
import { FOUNDER_EMAIL } from "@/config/founder";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BrandLoader } from "@/components/BrandLoader";
import { SplashScreen } from "@/components/SplashScreen";
import { LoadFailed } from "@/components/common/LoadFailed";
import { AdminList, AdminRow, adminLabel } from "@/components/admin/AdminList";
import { ConsoleHeader, ConsoleTitle } from "@/components/admin/ConsoleHeader";
import { FounderCopilot } from "@/components/founder/FounderCopilot";
import { FounderLiveUsers } from "@/components/founder/FounderLiveUsers";
import { FounderPlatformAnalytics } from "@/components/founder/FounderPlatformAnalytics";
import { FounderSignupJourneys } from "@/components/founder/FounderSignupJourneys";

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

const VIEWS = ["ask", "found", "use", "return", "pairs", "people", "signup", "live", "numbers"] as const;
type View = (typeof VIEWS)[number];
/** Pages with wide tables use the whole width on computers. */
const WIDE: View[] = ["people", "signup", "live", "numbers"];

// ============== Small pieces ==============
function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-9">
      <div className="flex items-center justify-between gap-3">
        <h2 className={adminLabel}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const box = "rounded-[22px] border border-card-border bg-card px-5 py-5";

function BarList({ rows, empty }: { rows: { label: string; value: number }[]; empty: string }) {
  if (!rows.length) return <p className="px-1 text-[16px] text-foreground">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className={`${box} space-y-4`}>
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between gap-3 text-[15px] text-foreground">
            <span className="min-w-0 break-words first-letter:uppercase">{r.label}</span>
            <span className="tabular-nums">{r.value}</span>
          </div>
          <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-sage" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One bar a day, oldest first. */
function DailyBars({ data }: { data: { date: string; therapists: number; clients: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.therapists + d.clients));
  return (
    <div className={box}>
      <ol aria-label="Sign-ups each day, last 14 days" className="flex h-28 items-end gap-1.5">
        {data.map((d) => {
          const text = `${fmtDate(d.date)}: ${d.clients} clients, ${d.therapists} therapists`;
          return (
            <li key={d.date} title={text} className="flex h-full flex-1 items-end">
              <span className="sr-only">{text}</span>
              <span aria-hidden="true" className="block w-full rounded-t-[4px] bg-sage" style={{ height: `${Math.max(3, ((d.clients + d.therapists) / max) * 100)}%` }} />
            </li>
          );
        })}
      </ol>
      {data.length > 0 && (
        <div aria-hidden="true" className="mt-2.5 flex justify-between text-[14px] text-muted-foreground">
          <span>{fmtDate(data[0].date)}</span><span>{fmtDate(data[data.length - 1].date)}</span>
        </div>
      )}
    </div>
  );
}

// ============== Everyone who joined ==============
type SortDir = "asc" | "desc";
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

interface Column<T> { key: keyof T & string; label: string; show?: (row: T) => ReactNode; /** Only on the person's own card, so the table stays readable. */ detail?: boolean }
type Person = { user_id: string; name: string; email: string; last_active_at: string | null };

function PeopleTable<T extends Person>({ title, file, rows, columns }: { title: string; file: string; rows: T[]; columns: Column<T>[] }) {
  const [sort, setSort] = useState<{ key: keyof T & string; dir: SortDir }>({ key: "last_active_at", dir: "desc" });
  const [open, setOpen] = useState<T | null>(null);
  const sorted = useMemo(() => [...rows].sort((a, b) => cmp(a[sort.key], b[sort.key], sort.dir)), [rows, sort]);
  const main = columns.filter((c) => !c.detail);
  const cell = (row: T, c: Column<T>) => (c.show ? c.show(row) : String(row[c.key] ?? "") || "None");
  return (
    <Section
      title={`${title}: ${rows.length}`}
      action={rows.length > 0 && (
        <Button variant="ghost" className="-mt-2 mb-1 h-11 rounded-full" onClick={() => exportCsv(`${file}-${new Date().toISOString().slice(0, 10)}.csv`, sorted as unknown as Record<string, unknown>[])}>
          <Download className="mr-2 h-4 w-4" aria-hidden="true" /> Download
        </Button>
      )}
    >
      {rows.length === 0 ? <p className="px-1 text-[16px] text-foreground">Nobody yet.</p> : (
        <>
          <div className="lg:hidden">
            <AdminList label={title}>
              {sorted.map((r) => <AdminRow key={r.user_id} title={r.name} sub={`Last active: ${fmtRelativeExact(r.last_active_at)}`} onClick={() => setOpen(r)} />)}
            </AdminList>
          </div>
          <div className="hidden overflow-x-auto rounded-[22px] border border-card-border bg-card lg:block">
            <table className="w-full text-left text-[14px] text-foreground">
              <thead className="border-b border-border/60">
                <tr>
                  {main.map((c) => (
                    <th key={c.key} aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className="whitespace-nowrap px-3 py-1 font-normal first:pl-5">
                      <button type="button" className="inline-flex min-h-10 items-center gap-1.5 text-muted-foreground hover:text-foreground" onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key && s.dir === "desc" ? "asc" : "desc" }))}>
                        {c.label}<ArrowUpDown className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sorted.map((r) => (
                  <tr key={r.user_id}>
                    {main.map((c, i) => (
                      <td key={c.key} className="whitespace-nowrap px-3 py-3 first:pl-5">
                        {i === 0 ? <button type="button" className="min-h-6 text-left font-semibold hover:underline" onClick={() => setOpen(r)}>{cell(r, c)}</button> : cell(r, c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Dialog open={!!open} onOpenChange={(isOpen) => { if (!isOpen) setOpen(null); }}>
        <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-md overflow-y-auto">
          {open && (
            <>
              <DialogHeader><DialogTitle>{open.name}</DialogTitle></DialogHeader>
              <dl className="divide-y divide-border/60">
                {columns.slice(1).map((c) => (
                  <div key={c.key} className="flex justify-between gap-4 py-3 text-[15px]">
                    <dt className="text-muted-foreground">{c.label}</dt>
                    <dd className="min-w-0 break-words text-right text-foreground">{cell(open, c)}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}

const THERAPIST_COLUMNS: Column<Therapist>[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "signed_up", label: "Joined", show: (p) => fmtDate(p.signed_up) },
  { key: "last_active_at", label: "Last active", show: (p) => fmtRelativeExact(p.last_active_at) },
  { key: "usage_frequency", label: "How often", detail: true },
  { key: "clients_connected", label: "Clients" },
  { key: "digests_received", label: "Session summaries", detail: true },
  { key: "discoverability", label: "Listing", detail: true, show: (p) => p.discoverability || "None" },
  { key: "source", label: "Found us through", detail: true },
  { key: "activated", label: "Up and running", show: (p) => (p.activated ? "Yes" : "Not yet") },
];

const CLIENT_COLUMNS: Column<Client>[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "signed_up", label: "Joined", show: (p) => fmtDate(p.signed_up) },
  { key: "last_active_at", label: "Last active", show: (p) => fmtRelativeExact(p.last_active_at) },
  { key: "usage_frequency", label: "How often", detail: true },
  { key: "checkins_total", label: "Check-ins" },
  { key: "moments_total", label: "Moments" },
  { key: "moments_kinds", label: "Which Moments", detail: true, show: (p) => p.moments_kinds?.join(", ").replace(/[-_]/g, " ") || "None" },
  { key: "ai_conversations", label: "Thera chats" },
  { key: "therapist_connected", label: "Has a therapist", show: (p) => (p.therapist_connected ? "Yes" : "No") },
  { key: "source", label: "Found us through", detail: true },
  { key: "activated", label: "Up and running", show: (p) => (p.activated ? "Yes" : "Not yet") },
];

// ============== Main page ==============
export default function Founder() {
  const { user, loading: authLoading } = useAuth();
  const say = useSay();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const isFounder = user?.email?.toLowerCase() === FOUNDER_EMAIL;
  const view = VIEWS.find((v) => v === params.get("view"));
  useBackOverride(view ? () => setParams({}, { replace: true }) : null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error } = await supabase.rpc("founder_dashboard_data" as any);
    setFailed(!!error);
    if (!error) setData(result as unknown as DashboardData);
    setLoading(false);
  }, [setFailed]);

  useEffect(() => {
    document.title = "Founder · Theralink";
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex,nofollow");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited calls resolve, not synchronously in the effect
    if (isFounder) void fetchData();
  }, [isFounder, fetchData, attempt]);

  if (authLoading) return <SplashScreen />;
  if (!isFounder) return <Navigate to="/" replace />;

  const titles: Record<View, string> = {
    ask: say("Ask about your numbers"),
    found: say("How people found you"),
    use: say("What people use"),
    return: say("Who comes back"),
    pairs: say("Therapists and their clients"),
    people: say("Everyone who joined"),
    signup: say("Where people stop signing up"),
    live: say("Online now"),
    numbers: say("Every number"),
  };

  const home = (d: DashboardData) => {
    const q = d.quick_stats;
    const joined = q.client_signups.current + q.therapist_signups.current;
    const before = q.client_signups.prev + q.therapist_signups.prev;
    const week: Record<Light, string> = { green: say("A steady week"), amber: say("A slightly quieter week"), red: say("A quieter week") };
    const top = d.acquisition.source_breakdown[0]?.source;
    const week1 = d.retention.day7_return;
    const subs: Partial<Record<View, string>> = {
      found: top ? say("Mostly {{name}}", { name: top.charAt(0).toUpperCase() + top.slice(1) }) : undefined,
      return: week1.denominator ? say("{{number}} of {{total}} after a week", { number: week1.numerator, total: week1.denominator }) : undefined,
    };
    const numbers = [
      { label: say("used Theralink"), now: q.active_users_wow.current, prev: q.active_users_wow.prev },
      { label: say("new clients"), now: q.client_signups.current, prev: q.client_signups.prev },
      { label: say("new therapists"), now: q.therapist_signups.current, prev: q.therapist_signups.prev },
    ];
    return (
      <>
        <ConsoleTitle
          title={week[d.header_health.status] ?? week.amber}
          sub={joined > before ? say("More people joined than last week.") : joined < before ? say("Fewer people joined than last week.") : say("As many people joined as last week.")}
        />
        <ul className={`${box} mb-9 grid grid-cols-3 gap-2`}>
          {numbers.map((n) => (
            <li key={n.label} className="min-w-0">
              <p className="font-display text-[34px] leading-none text-foreground">{n.now}</p>
              <p className="mt-2 hyphens-auto break-words text-[14px] leading-snug text-foreground">{n.label}</p>
              <p className="mt-0.5 text-[14px] text-muted-foreground">{say("{{number}} last week", { number: n.prev })}</p>
            </li>
          ))}
        </ul>
        <Section title={say("Worth doing this week")}>
          <div className="rounded-[22px] bg-forest px-5 text-[16px] leading-relaxed text-forest-foreground">
            {d.action_prompts?.length
              ? <ul className="divide-y divide-forest-foreground/20">{d.action_prompts.map((p) => <li key={p} className="py-4">{p}</li>)}</ul>
              : <p className="py-4">{say("Nothing special this week. Keep going.")}</p>}
          </div>
        </Section>
        <Section title={say("Look closer")}>
          <AdminList>
            {VIEWS.map((v) => <AdminRow key={v} title={titles[v]} sub={subs[v]} onClick={() => setParams({ view: v })} />)}
          </AdminList>
        </Section>
      </>
    );
  };

  const pages: Partial<Record<View, (d: DashboardData) => ReactNode>> = {
    found: (d) => (
      <>
        <Section title="This week">
          <BarList rows={d.acquisition.source_breakdown.map((s) => ({ label: s.source, value: s.count }))} empty="Nobody joined this week." />
        </Section>
        <Section title="New people each day"><DailyBars data={d.acquisition.daily_signups_14d} /></Section>
        <Section title="New people each week">
          <AdminList>
            <AdminRow title="This week" value={d.acquisition.three_week_comparison.this_week} />
            <AdminRow title="Last week" value={d.acquisition.three_week_comparison.last_week} />
            <AdminRow title="The week before" value={d.acquisition.three_week_comparison.prior_week} />
          </AdminList>
        </Section>
      </>
    ),
    use: (d) => (
      <>
        <Section title="This week">
          <AdminList>
            <AdminRow title="Check-ins" sub={`${d.engagement.checkins_prev_week} last week`} value={d.engagement.checkins_this_week} />
            <AdminRow title="Talks with Thera" value={d.engagement.ai_conversations_this_week} />
            <AdminRow title="Session summaries opened" value={d.engagement.digests_opened_this_week} />
            <AdminRow title="Focus areas changed" value={d.engagement.focus_areas_updated_this_week} />
            <AdminRow title="Voice notes" value={d.engagement.voice_notes_this_week} />
          </AdminList>
        </Section>
        <Section title="Moments opened this week">
          <BarList rows={d.engagement.moments_breakdown.map((m) => ({ label: m.kind.replace(/[-_]/g, " "), value: m.count }))} empty="No Moments opened this week." />
        </Section>
        <Section title="What people want help with">
          <BarList rows={d.focus_areas_ranked.slice(0, 15).map((f) => ({ label: f.focus.replace(/[-_]/g, " "), value: f.count }))} empty="Nobody has chosen a focus area yet." />
        </Section>
      </>
    ),
    return: (d) => (
      <>
        <Section title="After joining">
          <AdminList>
            <AdminRow title="Came back after a week" sub={humanRate(d.retention.day7_return.numerator, d.retention.day7_return.denominator, "people")} />
            <AdminRow title="Still here after a month" sub={humanRate(d.retention.day30_return.numerator, d.retention.day30_return.denominator, "people")} />
            <AdminRow title="Never came back" value={d.retention.never_returned} />
          </AdminList>
        </Section>
        <Section title="Quiet for 7 to 14 days">
          {d.retention.at_risk.length === 0 ? <p className="px-1 text-[16px] text-foreground">Nobody right now.</p> : (
            <AdminList>
              {d.retention.at_risk.map((u) => <AdminRow key={u.user_id} title={u.name} sub={`${u.email}. Last seen: ${fmtRelativeExact(u.last_active_at)}`} />)}
            </AdminList>
          )}
        </Section>
      </>
    ),
    pairs: (d) => (
      <Section title={`Working together: ${d.quick_stats.live_pairs}`}>
        {d.pairs.length === 0 ? <p className="px-1 text-[16px] text-foreground">Nobody is connected yet.</p> : (
          <AdminList>
            {d.pairs.map((p, i) => (
              <AdminRow
                key={i}
                title={`${p.therapist_name} and ${p.client_name}`}
                sub={`Connected ${fmtDate(p.connected_at)}. Last shared check-in: ${fmtRelativeExact(p.last_checkin_shared)}. Last session summary: ${fmtRelativeExact(p.last_digest_at)}`}
                value={p.status === "Active" ? "Active" : "Quiet"}
              />
            ))}
          </AdminList>
        )}
      </Section>
    ),
    people: (d) => (
      <>
        <Section title="Up and running">
          <AdminList>
            <AdminRow title="Therapists" value={d.quick_stats.activated_therapists} />
            <AdminRow title="Clients" value={d.quick_stats.activated_clients} />
          </AdminList>
        </Section>
        <PeopleTable title="Therapists" file="therapists" rows={d.therapists} columns={THERAPIST_COLUMNS} />
        <PeopleTable title="Clients" file="clients" rows={d.clients} columns={CLIENT_COLUMNS} />
      </>
    ),
  };

  const own: Partial<Record<View, ReactNode>> = {
    ask: <FounderCopilot />,
    signup: <FounderSignupJourneys />,
    live: <FounderLiveUsers />,
    numbers: <FounderPlatformAnalytics />,
  };
  const wide = view && WIDE.includes(view);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ConsoleHeader wide={!!wide} loading={loading} onRefresh={() => void fetchData()} />
      <main className="w-full flex-1 px-5 pb-16 pt-4">
        <div>
          <div className={`mx-auto ${wide ? "max-w-2xl lg:max-w-6xl" : "max-w-2xl"}`}>
            {view && <ConsoleTitle title={titles[view]} />}
            {view && own[view] ? own[view]
              : failed ? <LoadFailed onRetry={retry} />
              : !data ? <div className="flex justify-center py-16 text-sage"><BrandLoader size="md" /></div>
              : view ? pages[view]?.(data) : home(data)}
          </div>
        </div>
      </main>
    </div>
  );
}
