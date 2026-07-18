import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { WellbeingDimensionKey } from "@/hooks/useWellbeingDimensions";

export interface TrendPoint {
  date: string; // yyyy-mm-dd
  value: number | null; // 0-100 or null gap
}

interface State {
  data: TrendPoint[];
  loading: boolean;
  hasSignal: boolean;
}

/**
 * Map raw check-in scale (1-10) to a 0-100 status score, matching the
 * analyzer's convention: for stress/anxiety/burnout/overthinking, higher raw
 * value is worse, so we invert.
 */
function normalize(raw: number, invert: boolean): number {
  const clamped = Math.max(1, Math.min(10, raw));
  const pct = ((clamped - 1) / 9) * 100;
  return Math.round(invert ? 100 - pct : pct);
}

/**
 * Which underlying signal source powers this dimension. Dimensions absent
 * from this map return no history — the caller falls back to its static UI.
 */
type Source =
  | { kind: "checkin"; column: "mood_int" | "stress_int" | "sleep_quality_int" | "energy_level_int"; invert: boolean }
  | { kind: "count"; table: "reflections" | "user_tool_entries" };

const SOURCES: Partial<Record<WellbeingDimensionKey, Source>> = {
  mood: { kind: "checkin", column: "mood_int", invert: false },
  stress: { kind: "checkin", column: "stress_int", invert: true },
  sleep: { kind: "checkin", column: "sleep_quality_int", invert: false },
  energy: { kind: "checkin", column: "energy_level_int", invert: false },
  burnout: { kind: "checkin", column: "energy_level_int", invert: false },
  reflection_consistency: { kind: "count", table: "reflections" },
  coping_usage: { kind: "count", table: "user_tool_entries" },
};

export function dimensionHasHistory(dim: WellbeingDimensionKey): boolean {
  return dim in SOURCES;
}

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

function buildRange(days: number): string[] {
  const out: string[] = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export function useDimensionHistory(dimension: WellbeingDimensionKey, days: number) {
  const { user } = useAuth();
  const [state, setState] = useState<State>({ data: [], loading: true, hasSignal: false });

  useEffect(() => {
    if (!user?.id) {
      setState({ data: [], loading: false, hasSignal: false });
      return;
    }
    const source = SOURCES[dimension];
    if (!source) {
      setState({ data: [], loading: false, hasSignal: false });
      return;
    }
    let cancelled = false;
    (async () => {
      setState((s) => ({ ...s, loading: true }));
      const since = new Date();
      since.setUTCHours(0, 0, 0, 0);
      since.setUTCDate(since.getUTCDate() - (days - 1));
      const sinceIso = since.toISOString();

      const range = buildRange(days);
      const bucket = new Map<string, number[]>();
      for (const d of range) bucket.set(d, []);

      if (source.kind === "checkin") {
        const { data } = await supabase
          .from("check_ins")
          .select(`created_at, ${source.column}`)
          .eq("user_id", user.id)
          .gte("created_at", sinceIso)
          .not(source.column, "is", null)
          .order("created_at", { ascending: true });
        for (const row of (data ?? []) as any[]) {
          const day = dayKey(row.created_at);
          const raw = row[source.column];
          if (raw == null || !bucket.has(day)) continue;
          bucket.get(day)!.push(normalize(Number(raw), source.invert));
        }
      } else {
        const { data } = await supabase
          .from(source.table)
          .select("created_at")
          .eq("user_id", user.id)
          .gte("created_at", sinceIso);
        for (const row of (data ?? []) as any[]) {
          const day = dayKey(row.created_at);
          if (!bucket.has(day)) continue;
          bucket.get(day)!.push(1);
        }
      }

      const points: TrendPoint[] = range.map((date) => {
        const vals = bucket.get(date) ?? [];
        if (vals.length === 0) return { date, value: null };
        if (source.kind === "count") {
          // Cap at 3/day = 100 for a comfortable ceiling on consistency signals.
          return { date, value: Math.min(100, Math.round((vals.length / 3) * 100)) };
        }
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        return { date, value: Math.round(avg) };
      });

      const hasSignal = points.some((p) => p.value != null);
      if (!cancelled) setState({ data: points, loading: false, hasSignal });
    })();
    return () => { cancelled = true; };
  }, [user?.id, dimension, days]);

  return state;
}
