import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

type Saved = {
  id: string;
  topLabel: string;
  intensity: number;
  completed: number;
  total: number;
};

export function SavedPathCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [row, setRow] = useState<Saved | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) return;
      const since = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from("user_tool_entries")
        .select("id, entry_data, created_at")
        .eq("user_id", user.id)
        .eq("tool_type", "focus_path")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(1);
      const r = data?.[0];
      if (!r || cancelled) return;
      const ed = (r.entry_data ?? {}) as Record<string, unknown>;
      if ((ed as any).resolved_at || (ed as any).escalated_at) return;
      const plan = (ed as any).plan as { circleTag?: string | null } | undefined;
      if (!plan) return;
      const total = 2 + (plan.circleTag ? 1 : 0) + 1; // reset + journal + circle? + thera
      setRow({
        id: r.id as string,
        topLabel: ((ed as any).top_item_label as string) ?? "what you named",
        intensity: ((ed as any).intensity as number) ?? 5,
        completed: (((ed as any).completed as string[]) ?? []).length,
        total,
      });
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  if (!row) return null;

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/[0.04] p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span className="uppercase tracking-wide">Your saved path</span>
      </div>
      <p className="font-display italic text-foreground leading-snug mb-1">
        Pick up where you left off — "{row.topLabel}"
      </p>
      <p className="text-xs text-muted-foreground mb-3">
        {row.completed} of {row.total} steps done so far.
      </p>
      <Button size="sm" onClick={() => navigate("/focus/path")}>
        Continue your path <ArrowRight className="h-3.5 w-3.5 ml-1" />
      </Button>
    </div>
  );
}
