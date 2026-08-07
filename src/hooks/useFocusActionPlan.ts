import { invokeFn } from "@/lib/invokeFn";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { resolveSuggestionRoute } from "@/lib/appRoutes";
import { useAuth } from "@/lib/auth";

export type FocusSlot = "right_now" | "later_today" | "this_afternoon" | "tonight";

export interface FocusRecommendation {
  id: string;
  slot: FocusSlot;
  action_id: string | null;
  title: string;
  body: string;
  category: string | null;
  reason: string | null;
  route: string | null;
  status: "pending" | "completed" | "skipped" | "saved" | "replaced";
  focus_date: string;
  severity?: number | null;
  plan_title?: string | null;
  plan_summary?: string | null;
  concern?: string | null;

}

/**
 * Ensure "write / journal / reflect" style actions always open the
 * journal composer rather than the check-in history page.
 */
function remapRoute(rec: FocusRecommendation): FocusRecommendation {
  const hay = `${rec.title ?? ""} ${rec.body ?? ""} ${rec.category ?? ""}`.toLowerCase();
  const looksLikeWriting = /(write|writing|journal|reflect|note it|note down|jot)/.test(hay);
  const bad = !rec.route || /check-?in\/history|checkin\/history|\/history/i.test(rec.route);
  if (looksLikeWriting && (bad || /^\/journal(\?|$)/.test(rec.route ?? ""))) {
    return { ...rec, route: "/journal/new" };
  }
  // Anything that does not resolve to a real screen is dropped rather than 404ing.
  return { ...rec, route: resolveSuggestionRoute(rec.route) };
}

interface State {
  data: FocusRecommendation[];
  loading: boolean;
  generating: boolean;
}

const SLOT_ORDER: FocusSlot[] = ["right_now", "later_today", "this_afternoon", "tonight"];

function sortRecs(rows: FocusRecommendation[]): FocusRecommendation[] {
  return [...rows]
    .map(remapRoute)
    .sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function useFocusActionPlan() {
  const { user } = useAuth();
  const [state, setState] = useState<State>({ data: [], loading: true, generating: false });

  const load = useCallback(async () => {
    if (!user?.id) {
      setState({ data: [], loading: false, generating: false });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    const today = todayISO();

    const { data } = await supabase
      .from("focus_recommendations" as any)
      .select("*")
      .eq("user_id", user.id)
      .eq("focus_date", today);

    const rows = ((data as any) ?? []) as FocusRecommendation[];
    if (rows.length >= SLOT_ORDER.length) {
      setState({ data: sortRecs(rows), loading: false, generating: false });
      return;
    }

    // Ask edge function to generate today's plan
    setState({ data: sortRecs(rows), loading: false, generating: true });
    try {
      const { data: fnData } = await invokeFn("generate-focus-plan", { local_hour: new Date().getHours() });
      const fresh = ((fnData as any)?.recommendations ?? []) as FocusRecommendation[];
      setState({ data: sortRecs(fresh), loading: false, generating: false });
    } catch (e) {
      console.warn("[useFocusActionPlan] generate failed", e);
      setState((s) => ({ ...s, generating: false }));
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = useCallback(
    async (id: string, status: FocusRecommendation["status"]) => {
      // Optimistic
      setState((s) => ({
        ...s,
        data: s.data.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
      const patch: any = { status };
      if (status === "completed") patch.completed_at = new Date().toISOString();
      const { error } = await supabase
        .from("focus_recommendations" as any)
        .update(patch)
        .eq("id", id);
      if (error) {
        console.warn("update focus rec failed", error);
        void load(); // resync on failure
        return;
      }
      // Refresh the shared intelligence profile when the user completes an
      // action — updates focus_completion_rate + unused_strategies.
      if (status === "completed") {
        supabase.functions.invoke("update-intelligence-profile", { body: {} }).catch(() => {});
        if (user?.id) {
          void import("@/lib/interventionOutcomes").then(({ logInterventionOutcome }) =>
            logInterventionOutcome("focus_slot", user.id).catch(() => {}),
          );
        }
      }
    },
    [load],
  );


  const regeneratePlan = useCallback(
    async (opts?: { customText?: string; lifeExperienceIds?: string[]; customEntries?: string[] }) => {
      setState((s) => ({ ...s, generating: true }));
      try {
        const { data: fnData } = await invokeFn("generate-focus-plan", {
            force: true,
            local_hour: new Date().getHours(),
            custom_text: opts?.customText,
            life_experiences: opts?.lifeExperienceIds,
            custom_focus_areas: opts?.customEntries,
        });
        const fresh = ((fnData as any)?.recommendations ?? []) as FocusRecommendation[];
        setState({ data: sortRecs(fresh), loading: false, generating: false });
        // Re-read from the database so the card always reflects the
        // persisted plan, even if another regenerate landed concurrently.
        const today = todayISO();
        if (user?.id) {
          const { data: rows } = await supabase
            .from("focus_recommendations" as any)
            .select("*")
            .eq("user_id", user.id)
            .eq("focus_date", today);
          const persisted = ((rows as any) ?? []) as FocusRecommendation[];
          if (persisted.length) {
            setState({ data: sortRecs(persisted), loading: false, generating: false });
          }
        }
      } catch (e) {
        console.warn("[useFocusActionPlan] regenerate failed", e);
        setState((s) => ({ ...s, generating: false }));
      }
    },
    [user?.id],
  );

  return {
    ...state,
    reload: load,
    complete: (id: string) => updateStatus(id, "completed"),
    skip: (id: string) => updateStatus(id, "skipped"),
    save: (id: string) => updateStatus(id, "saved"),
    regeneratePlan,
  };
}
