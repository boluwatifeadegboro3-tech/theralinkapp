import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export type WellbeingDimensionKey =
  | "anxiety" | "stress" | "mood" | "emotional_regulation"
  | "confidence" | "self_esteem" | "motivation" | "energy" | "sleep"
  | "social_connection" | "burnout" | "overthinking" | "relationships"
  | "work_study_stress" | "recovery" | "coping_usage" | "reflection_consistency";

export interface WellbeingDimension {
  id: string;
  user_id: string;
  dimension: WellbeingDimensionKey;
  status_score: number | null;
  confidence: number;
  direction: "improving" | "stable" | "worsening" | null;
  signal_count: number;
  evidence: unknown;
  last_updated_at: string;
  updated_at: string;
}

interface State {
  data: WellbeingDimension[];
  loading: boolean;
  error: string | null;
}

export function useWellbeingDimensions() {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<State>({ data: [], loading: true, error: null });

  const load = useCallback(async () => {
    if (!userId) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    const { data, error } = await supabase
      .from("wellbeing_dimensions" as any)
      .select("*")
      .eq("user_id", userId)
      .order("last_updated_at", { ascending: false });
    if (error) {
      setState({ data: [], loading: false, error: error.message });
      return;
    }
    setState({ data: (data as any) ?? [], loading: false, error: null });
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside load run after its awaited Supabase call resolves, not synchronously in this effect
    void load();
  }, [load]);

  return { ...state, reload: load };
}
