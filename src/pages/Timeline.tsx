import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageSkeleton } from "@/components/skeletons/PageSkeleton";
import { AppShell } from "@/components/layout/AppShell";
import { format } from "date-fns";

interface Milestone {
  id: string;
  user_id: string;
  dimension: string | null;
  kind: string;
  title: string;
  body: string | null;
  metadata: Record<string, unknown>;
  occurred_at: string;
}

/**
 * Personal timeline. Chronological view of auto-generated wellbeing milestones
 * plus manual reflection markers. Empty state is a real message, not a fake
 * placeholder milestone.
 */
export default function Timeline() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const dimensionFilter = params.get("dimension");
  const [rows, setRows] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      let q = supabase
        .from("wellbeing_milestones" as any)
        .select("*")
        .eq("user_id", user.id)
        .order("occurred_at", { ascending: false })
        .limit(100);
      if (dimensionFilter) q = q.eq("dimension", dimensionFilter);
      const { data } = await q;
      if (!cancelled) {
        setRows((data as any) ?? []);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, dimensionFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, Milestone[]>();
    for (const r of rows) {
      const key = r.occurred_at.slice(0, 7); // yyyy-mm
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(r);
    }
    return Array.from(map.entries());
  }, [rows]);

  if (loading) return <AppShell><PageSkeleton lines={6} /></AppShell>;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold">Your timeline</h1>
          <p className="text-sm text-muted-foreground">
            {dimensionFilter
              ? `Milestones for ${dimensionFilter.replace(/_/g, " ")}.`
              : "Automatically captured moments of change in your wellbeing."}
          </p>
        </header>

        {rows.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No milestones yet. Keep checking in — TheraLink marks meaningful shifts as they appear in your data.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {grouped.map(([month, items]) => (
              <section key={month} className="space-y-2">
                <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {format(new Date(month + "-01"), "MMMM yyyy")}
                </h2>
                <ul className="space-y-2">
                  {items.map((m) => (
                    <li key={m.id}>
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">{m.title}</CardTitle>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(m.occurred_at), "MMM d, yyyy")}
                            {m.dimension ? ` · ${m.dimension.replace(/_/g, " ")}` : ""}
                          </p>
                        </CardHeader>
                        {m.body ? (
                          <CardContent className="pt-0 text-sm text-muted-foreground">{m.body}</CardContent>
                        ) : null}
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
