import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Direction } from "@/lib/insightMapping";

export interface InsightAction {
  id: string;
  action_key: string;
  label: string;
  cta_kind: string;
  cta_href: string | null;
  priority: number;
  dimension: string;
  direction: Direction;
}

/**
 * Fetches the top N insight_actions for a dimension+direction pair.
 * Ordered by priority (lowest first = most important).
 */
export function useInsightActions(
  dimension: string | null | undefined,
  direction: Direction | null | undefined,
  limit = 3,
): { actions: InsightAction[]; loading: boolean } {
  const [actions, setActions] = useState<InsightAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!dimension || !direction) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clears results when the dimension/direction props become empty, not render-computable
      setActions([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("insight_actions" as any)
        .select("id, action_key, label, cta_kind, cta_href, priority, dimension, direction")
        .eq("dimension", dimension)
        .eq("direction", direction)
        .eq("active", true)
        .order("priority", { ascending: true })
        .limit(limit);
      if (!cancelled) {
        setActions((data as any) ?? []);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [dimension, direction, limit]);

  return { actions, loading };
}
