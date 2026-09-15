import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/skeletons/PageSkeleton";
import { SmartBackButton } from "@/components/navigation/SmartBackButton";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { DesktopShell } from "@/components/layout/DesktopShell";
import { format, isToday, isYesterday } from "date-fns";
import {
  Activity,
  Flag,
  Heart,
  MessageCircle,
  Pencil,
  Sparkles,
  Wind,
} from "lucide-react";

/**
 * Unified Between-Session Timeline. Chronologically merges every
 * meaningful signal for a user — check-ins, reflections, tool entries
 * (grounding / breathing / etc), captured moments, chat conversations,
 * and auto-generated wellbeing milestones — into one story of the day.
 */

type Kind =
  | "check_in"
  | "reflection"
  | "tool"
  | "moment"
  | "chat"
  | "milestone";

interface TimelineEvent {
  id: string;
  kind: Kind;
  occurredAt: string;
  title: string;
  body?: string | null;
  meta?: string | null;
  href?: string | null;
  positive?: boolean;
  negative?: boolean;
}

const KIND_META: Record<Kind, { label: string; icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  check_in: { label: "Check-in", icon: Heart, tone: "bg-primary/10 text-primary border-primary/25" },
  reflection: { label: "Reflection", icon: Pencil, tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25" },
  tool: { label: "Tool", icon: Wind, tone: "bg-sky-500/10 text-sky-700 border-sky-500/25" },
  moment: { label: "Moment", icon: Sparkles, tone: "bg-amber-500/10 text-amber-700 border-amber-500/25" },
  chat: { label: "Thera", icon: MessageCircle, tone: "bg-violet-500/10 text-violet-700 border-violet-500/25" },
  milestone: { label: "Milestone", icon: Flag, tone: "bg-teal-500/10 text-teal-700 border-teal-500/25" },
};

const FILTERS: { key: Kind | "all" | "positive" | "negative"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "check_in", label: "Check-ins" },
  { key: "reflection", label: "Reflections" },
  { key: "tool", label: "Tools" },
  { key: "moment", label: "Moments" },
  { key: "chat", label: "Thera" },
  { key: "milestone", label: "Milestones" },
  { key: "positive", label: "Positive days" },
  { key: "negative", label: "Hard days" },
];

function moodWord(m: number | null | undefined): string {
  if (typeof m !== "number") return "Check-in";
  if (m >= 8) return "Light";
  if (m >= 6) return "Steady";
  if (m >= 4) return "Tender";
  return "Heavy";
}

function dayLabel(d: Date): string {
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEEE, MMM d");
}

export default function Timeline() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const activeFilter = (params.get("filter") ?? "all") as (typeof FILTERS)[number]["key"];
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      const uid = user.id;
      const sb = supabase as unknown as {
        from: (t: string) => {
          select: (cols: string, opts?: unknown) => {
            eq: (c: string, v: string) => {
              order: (c: string, o: { ascending: boolean }) => {
                limit: (n: number) => Promise<{ data: Record<string, unknown>[] | null }>;
              };
            };
          };
        };
      };

      const [
        { data: checkins },
        { data: reflections },
        { data: tools },
        { data: moments },
        { data: chats },
        { data: milestones },
      ] = await Promise.all([
        supabase
          .from("check_ins")
          .select("id, mood_int, stress_int, feeling_tags, reflection_text, created_at")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .limit(80),
        sb.from("reflections")
          .select("id, title, a1, q1, insight_body, notice_kind, mood_at_time, created_at")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .limit(80),
        supabase
          .from("user_tool_entries")
          .select("id, tool_type, entry_data, created_at")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .limit(80),
        supabase
          .from("captured_moments")
          .select("id, kind, text, created_at")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .limit(40),
        supabase
          .from("chat_conversations")
          .select("id, title, created_at")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .limit(40),
        sb.from("wellbeing_milestones")
          .select("id, title, body, dimension, occurred_at")
          .eq("user_id", uid)
          .order("occurred_at", { ascending: false })
          .limit(60),
      ]);

      const merged: TimelineEvent[] = [];

      (checkins ?? []).forEach((c) => {
        const row = c as Record<string, unknown>;
        const mood = (row.mood_int as number | null) ?? null;
        const stress = (row.stress_int as number | null) ?? null;
        const tags = (row.feeling_tags as string[] | null) ?? null;
        merged.push({
          id: `ci-${row.id}`,
          kind: "check_in",
          occurredAt: row.created_at as string,
          title: moodWord(mood),
          body: (row.reflection_text as string | null) ?? (tags?.length ? tags.slice(0, 4).join(" · ") : null),
          meta: [
            typeof mood === "number" ? `Mood ${mood}/10` : null,
            typeof stress === "number" ? `Stress ${stress}/10` : null,
          ].filter(Boolean).join(" · "),
          positive: typeof mood === "number" && mood >= 7,
          negative: typeof mood === "number" && mood <= 3,
          href: "/history",
        });
      });

      (reflections ?? []).forEach((r) => {
        merged.push({
          id: `rf-${r.id}`,
          kind: "reflection",
          occurredAt: r.created_at as string,
          title: (r.title as string) ?? "Reflection",
          body: (r.a1 as string | null) ?? (r.insight_body as string | null) ?? null,
          meta: r.notice_kind ? `From "${r.notice_kind}" insight` : null,
          href: "/history?tab=checkins",
        });
      });

      (tools ?? []).forEach((t) => {
        const row = t as Record<string, unknown>;
        const type = ((row.tool_type as string | null) || "").replace(/_/g, " ");
        merged.push({
          id: `tl-${row.id}`,
          kind: "tool",
          occurredAt: row.created_at as string,
          title: type ? type.replace(/\b\w/g, (m: string) => m.toUpperCase()) : "Tool used",
          body: null,
          meta: "Completed",
        });
      });

      (moments ?? []).forEach((m) => {
        const row = m as Record<string, unknown>;
        merged.push({
          id: `mm-${row.id}`,
          kind: "moment",
          occurredAt: row.created_at as string,
          title: row.kind ? String(row.kind).replace(/_/g, " ") : "Moment",
          body: (row.text as string | null) ?? null,
        });
      });

      (chats ?? []).forEach((c) => {
        const row = c as Record<string, unknown>;
        merged.push({
          id: `ch-${row.id}`,
          kind: "chat",
          occurredAt: row.created_at as string,
          title: (row.title as string) ?? "Talked with Thera",
          body: null,
          href: "/thera",
        });
      });

      (milestones ?? []).forEach((m) => {
        merged.push({
          id: `ms-${m.id}`,
          kind: "milestone",
          occurredAt: m.occurred_at as string,
          title: m.title as string,
          body: (m.body as string | null) ?? null,
          meta: m.dimension ? String(m.dimension).replace(/_/g, " ") : null,
          positive: true,
        });
      });

      merged.sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1));

      if (!cancelled) {
        setEvents(merged);
        setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [user?.id]);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return events;
    if (activeFilter === "positive") return events.filter((e) => e.positive);
    if (activeFilter === "negative") return events.filter((e) => e.negative);
    return events.filter((e) => e.kind === activeFilter);
  }, [events, activeFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    for (const e of filtered) {
      const d = new Date(e.occurredAt);
      const key = format(d, "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return Array.from(map.entries());
  }, [filtered]);

  if (loading) return <PageSkeleton lines={6} />;

  return (
    <div className="min-h-screen pb-28 md:pb-0">
      <DesktopShell><div className="w-full max-w-2xl mx-auto lg:mx-0 px-4 py-6 space-y-5">
      <header className="space-y-1">
        <SmartBackButton label="" size="icon" ariaLabel="Back" className="-ml-2 mb-1" />
        <h1 className="text-2xl font-semibold tracking-tight">Between-session timeline</h1>
        <p className="text-sm text-muted-foreground">
          Everything that happened between sessions — check-ins, reflections, tools, moments and Thera — in one story.
        </p>
      </header>

      {/* Filter chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => {
          const active = f.key === activeFilter;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(params);
                if (f.key === "all") next.delete("filter");
                else next.set("filter", f.key);
                setParams(next, { replace: true });
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:bg-muted"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <Activity className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">
              Nothing on your timeline yet. Check in, reflect, or use a tool — everything you do will land here.
            </p>
            <Button asChild size="sm" variant="secondary">
              <Link to="/check-in">Start with a check-in</Link>
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Nothing matches this filter yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {grouped.map(([day, items]) => (
            <section key={day} className="space-y-2">
              <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground px-1">
                {dayLabel(new Date(day + "T00:00:00"))}
              </h2>
              <ul className="space-y-2">
                {items.map((e) => (
                  <TimelineRow key={e.id} event={e} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      </div></DesktopShell>
      <MobileBottomNav />
    </div>
  );
}

function TimelineRow({ event }: { event: TimelineEvent }) {
  const meta = KIND_META[event.kind];
  const Icon = meta.icon;
  const time = format(new Date(event.occurredAt), "h:mm a");

  const content = (
    <Card className="hover:border-primary/30 transition-colors">
      <CardContent className="py-3 px-4">
        <div className="flex items-start gap-3">
          <div className={`shrink-0 rounded-full h-8 w-8 flex items-center justify-center border ${meta.tone}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium text-sm truncate">{event.title}</p>
              <span className="text-[11px] text-muted-foreground shrink-0">{time}</span>
            </div>
            {event.meta && (
              <p className="text-[11px] text-muted-foreground mt-0.5">{event.meta}</p>
            )}
            {event.body && (
              <p className="text-sm text-muted-foreground mt-1.5 line-clamp-3">{event.body}</p>
            )}
            <Badge variant="outline" className={`mt-2 text-[10px] font-normal ${meta.tone}`}>
              {meta.label}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return <li>{event.href ? <Link to={event.href} className="block no-underline text-inherit">{content}</Link> : content}</li>;
}
