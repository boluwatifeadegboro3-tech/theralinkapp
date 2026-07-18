import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { DimensionTrendChart } from "@/components/wellbeing/DimensionTrendChart";
import { useWellbeingDimensions, type WellbeingDimensionKey } from "@/hooks/useWellbeingDimensions";
import { PageSkeleton } from "@/components/skeletons/PageSkeleton";

const LABELS: Record<string, string> = {
  mood: "Mood",
  stress: "Stress",
  sleep: "Sleep",
  anxiety: "Anxiety",
  overthinking: "Overthinking",
  burnout: "Energy & burnout",
  reflection_consistency: "Reflection consistency",
  coping_usage: "Coping tool use",
  emotional_regulation: "Emotional regulation",
  confidence: "Confidence",
  self_esteem: "Self-worth",
  motivation: "Motivation",
  energy: "Energy",
  social_connection: "Social connection",
  relationships: "Relationships",
  work_study_stress: "Work / study stress",
  recovery: "Recovery",
};

const RANGES: { key: "7" | "30" | "90"; label: string; days: number }[] = [
  { key: "7", label: "7d", days: 7 },
  { key: "30", label: "30d", days: 30 },
  { key: "90", label: "90d", days: 90 },
];

interface Milestone {
  id: string;
  title: string;
  body: string | null;
  occurred_at: string;
  dimension: string | null;
}

export default function WellbeingDimensionDetail() {
  const { dimension } = useParams<{ dimension: string }>();
  const nav = useNavigate();
  const { user } = useAuth();
  const { data: dims, loading: dimsLoading } = useWellbeingDimensions();
  const [range, setRange] = useState<"7" | "30" | "90">("30");
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [msLoading, setMsLoading] = useState(true);

  const key = (dimension ?? "") as WellbeingDimensionKey;
  const label = LABELS[key] ?? (dimension ?? "").replace(/_/g, " ");
  const current = useMemo(() => dims.find((d) => d.dimension === key), [dims, key]);
  const days = RANGES.find((r) => r.key === range)!.days;

  useEffect(() => {
    if (!user?.id || !dimension) return;
    let cancelled = false;
    (async () => {
      setMsLoading(true);
      const { data } = await supabase
        .from("wellbeing_milestones" as any)
        .select("id, title, body, occurred_at, dimension")
        .eq("user_id", user.id)
        .eq("dimension", dimension)
        .order("occurred_at", { ascending: false })
        .limit(50);
      if (!cancelled) {
        setMilestones((data as any) ?? []);
        setMsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, dimension]);

  if (dimsLoading) return <PageSkeleton lines={6} />;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => nav(-1)} aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">{label}</h1>
          {current ? (
            <p className="text-sm text-muted-foreground">
              {current.status_score != null ? `${current.status_score} / 100` : "Not enough signal yet"}
              {current.direction ? ` · ${current.direction.replace(/_/g, " ")}` : ""}
            </p>
          ) : null}
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-base">Trend</CardTitle>
          <div className="inline-flex rounded-md border p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`px-2.5 py-1 text-xs rounded ${
                  range === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <DimensionTrendChart dimension={key} days={days} height={240} variant="full" />
        </CardContent>
      </Card>

      <section className="space-y-2">
        <h2 className="text-sm font-medium">Milestones</h2>
        {msLoading ? (
          <div className="h-16 animate-pulse rounded bg-muted/40" />
        ) : milestones.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              No milestones for {label.toLowerCase()} yet.
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-2">
            {milestones.map((m) => (
              <li key={m.id}>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{m.title}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(m.occurred_at), "MMM d, yyyy")}
                    </p>
                  </CardHeader>
                  {m.body ? (
                    <CardContent className="pt-0 text-sm text-muted-foreground">{m.body}</CardContent>
                  ) : null}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
