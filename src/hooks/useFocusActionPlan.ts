import { keepPlanWords, planInLanguage, planLanguage } from '@/lib/focusPlanWords';
import { invokeFn } from "@/lib/invokeFn";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { resolveFocusActionRoute } from "@/lib/appRoutes";
import { useAuth } from "@/lib/auth";
import { isFocusPlanDirty, clearFocusPlanDirty, focusRegenInFlight } from "@/lib/focusPlanDirty";

export type FocusSlot = "right_now" | "later_today" | "this_afternoon" | "tonight" | `extra_${number}`;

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
  language?: string | null;
  severity?: number | null;
  plan_title?: string | null;
  plan_summary?: string | null;
  concern?: string | null;
  duration_min?: number | null;
  /** True when this step belongs to the user's active wellbeing goal,
   * rather than a taxonomy/custom-text concern — lets the UI visually
   * separate "your focus" from everything else. */
  is_goal?: boolean;

}

/**
 * Ensure "write / journal / reflect" style actions always open the
 * journal composer rather than the check-in history page.
 */
export function remapRoute(rec: FocusRecommendation): FocusRecommendation {
  const hay = `${rec.title ?? ""} ${rec.body ?? ""} ${rec.category ?? ""}`.toLowerCase();
  // "Talk to Thera" steps open the chat itself, primed with the step.
  if (/\bthera\b/.test(`${rec.title ?? ""}`.toLowerCase()) && !/^\/(thera|support-chat|chat)(\?|$)/.test(rec.route ?? "")) {
    return { ...rec, route: `/thera?from=focus_step&ref=${encodeURIComponent(rec.body || rec.title)}` };
  }
  const looksLikeWriting = /(write|writing|journal|reflect|note it|note down|jot)/.test(hay);
  const bad = !rec.route || /^\/(check-?in\/history|checkin\/history)(\?|$)/i.test(rec.route);
  if (looksLikeWriting && (bad || /^\/(journal|history)(\?|$)/.test(rec.route ?? ""))) {
    return { ...rec, route: "/journal/new" };
  }
  return { ...rec, route: resolveFocusActionRoute(rec) };
}

interface State {
  data: FocusRecommendation[];
  loading: boolean;
  generating: boolean;
  /** Today's steps could not be made or read; only worth saying when there are none to show. */
  failed?: boolean;
}

/* Module-level cache so returning to the dashboard renders instantly from
 * the last-known plan instead of showing a loading gap while we re-fetch. */
// Also persisted to localStorage so a cold app open shows today's steps
// immediately while the fresh copy loads quietly behind them.
class PersistedPlanCache extends Map<string, FocusRecommendation[]> {
  get(key: string) {
    const hit = super.get(key);
    if (hit) return hit;
    try {
      const raw = localStorage.getItem(`theralink_focus_plan:${key}`);
      if (!raw) return undefined;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return undefined;
      const normalized = (parsed as FocusRecommendation[]).map(remapRoute);
      super.set(key, normalized);
      return normalized;
    } catch {
      return undefined;
    }
  }
  delete(key: string) {
    try { localStorage.removeItem(`theralink_focus_plan:${key}`); } catch { /* ignore */ }
    return super.delete(key);
  }
  set(key: string, value: FocusRecommendation[]) {
    super.set(key, value);
    try {
      localStorage.setItem(`theralink_focus_plan:${key}`, JSON.stringify(value));
    } catch { /* storage blocked: memory cache still works */ }
    return this;
  }
}
const planCache = new PersistedPlanCache();
/* When each cached plan was last read from the server. Coming back to the
 * dashboard within a minute renders the cached plan and skips the refetch,
 * so the card never flickers or briefly empties. */
const planFetchedAt = new Map<string, number>();
const PLAN_FRESH_MS = 60_000;
/** Asks for today's steps. The call answers with an error instead of throwing, so an empty answer counts as a failure too. */
async function makePlan(body: Record<string, unknown>, translatedFrom?: FocusRecommendation[]): Promise<FocusRecommendation[]> {
  const { data, error } = await invokeFn("generate-focus-plan", body);
  if (error) throw error;
  const answer = data as { recommendations?: FocusRecommendation[]; translated?: boolean } | null;
  const rows = answer?.recommendations;
  if (!rows?.length) throw new Error("No steps came back");
  const sorted = sortRecs(rows);
  const owner = (rows[0] as { user_id?: string }).user_id;
  if (owner) keepPlanWords(owner, todayISO(), sorted, answer?.translated ? translatedFrom : undefined);
  return sorted;
}

/* One request per language at a time: the language screen starts it, and
 * Today's focus waits for the same answer instead of asking again. */
const inLanguage = new Map<string, Promise<FocusRecommendation[]>>();
function planFor(userId: string, language: string, body: Record<string, unknown>, from?: FocusRecommendation[]) {
  const key = `${userId}:${todayISO()}:${planLanguage(language)}`;
  const running = inLanguage.get(key);
  if (running) return running;
  const started = makePlan({ ...body, language }, from).finally(() => inLanguage.delete(key));
  inLanguage.set(key, started);
  return started;
}

/** Called as soon as a language is chosen, so today's steps are ready in it by the time they are seen. */
export async function prepareFocusPlan(userId: string, language: string): Promise<void> {
  const today = todayISO();
  const now = planCache.get(planCacheKey(userId, today));
  if (!now?.length || isFocusPlanDirty(today) || focusRegenInFlight() || planInLanguage(userId, today, now, language)) return;
  try {
    const fresh = await planFor(userId, language, { force: false, local_hour: new Date().getHours() }, now);
    planCache.set(planCacheKey(userId, today), fresh);
  } catch { /* Today's focus asks again when it opens */ }
}

function planCacheKey(userId: string, date: string) {
  return `${userId}:${date}`;
}

const SLOT_ORDER: FocusSlot[] = ["right_now", "later_today", "this_afternoon", "tonight"];

/** Named slots keep their time-of-day order; extra_N slots sort after, numerically. */
function slotRank(slot: FocusSlot): number {
  const base = SLOT_ORDER.indexOf(slot);
  if (base >= 0) return base;
  const m = /^extra_(\d+)$/.exec(slot);
  return m ? 100 + Number(m[1]) : 999;
}

function sortRecs(rows: FocusRecommendation[]): FocusRecommendation[] {
  return [...rows]
    .map(remapRoute)
    .sort((a, b) => slotRank(a.slot) - slotRank(b.slot));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function useFocusActionPlan() {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const today0 = todayISO();
  const cached = user?.id ? planCache.get(planCacheKey(user.id, today0)) : undefined;
  const [state, setState] = useState<State>(
    cached?.length ? { data: cached, loading: false, generating: false } : { data: [], loading: true, generating: false },
  );

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- reviewed: deps array already captures every component-scope value this closure uses (user?.id, i18n.language); everything else is a module-level import
  const load = useCallback(async () => {
    if (!user?.id) {
      setState({ data: [], loading: false, generating: false });
      return;
    }
    const today = todayISO();
    const pending = focusRegenInFlight();
    if (pending) {
      setState({ data: [], loading: true, generating: true });
      await pending;
    }
    const dirty = isFocusPlanDirty(today);
    const found = planCache.get(planCacheKey(user.id, today));
    // A cached/persisted plan generated in a different language than the app
    // is currently showing is stale, even if it's otherwise fresh for today —
    // treat it the same as no plan so it gets regenerated instead of shown
    // in the wrong language, unless this device already has its words in that language.
    const hit = found && planInLanguage(user.id, today, found, i18n.language);
    // Cache hit — render instantly, refresh quietly in the background.
    if (hit?.length && !dirty) {
      setState({ data: hit, loading: false, generating: false });
      const fetchedAt = planFetchedAt.get(planCacheKey(user.id, today)) ?? 0;
      if (Date.now() - fetchedAt < PLAN_FRESH_MS) return;
    } else {
      setState((s) => ({ ...s, loading: true, failed: false }));
    }

    const [{ data }, { data: prof }] = await Promise.all([
      supabase.from("focus_recommendations" as any).select("*").eq("user_id", user.id).eq("focus_date", today),
      supabase.from("profiles").select("life_experiences, custom_focus_areas").eq("id", user.id).maybeSingle(),
    ]);

    const rows = ((data as any) ?? []) as FocusRecommendation[];
    // A saved plan missing any selected focus area is incomplete: regenerate
    // (the incomplete steps stay on screen until the full plan arrives).
    let incomplete = false;
    if (rows.length > 0) {
      const le = ((prof as any)?.life_experiences ?? []) as any[];
      const ids: string[] = le.flatMap((g) => (typeof g === "string" ? [g] : Array.isArray(g?.items) ? g.items : []));
      const wanted = [...ids, ...(((prof as any)?.custom_focus_areas ?? []) as string[])]
        .filter((v) => typeof v === "string" && v.trim() && v !== "thoughts_that_scare_me" && v !== "hurt_myself_when_too_much")
        .map((v) => (v.includes("_") ? v.replace(/_/g, " ") : v).trim().toLowerCase());
      const have = new Set(rows.map((r) => String(r.concern ?? "").trim().toLowerCase()));
      incomplete = !wanted.every((w) => have.has(w));
    }
    // Any persisted plan for today is the plan. Plans are now sized by how
    // many focus areas the user carries, so a count test caused needless
    // regeneration (and the card briefly emptying) on short plans.
    const readable = planInLanguage(user.id, today, rows, i18n.language);
    if (rows.length > 0 && !incomplete && !dirty && readable) {
      const sorted = sortRecs(readable);
      // What is stored stays as it is on the server: its words decide whether the kept ones still fit.
      keepPlanWords(user.id, today, readable === rows ? rows : []);
      planCache.set(planCacheKey(user.id, today), sorted);
      planFetchedAt.set(planCacheKey(user.id, today), Date.now());
      setState({ data: sorted, loading: false, generating: false });
      return;
    }

    // Ask edge function to generate today's plan
    // Keep whatever is already on screen while a fresh plan is generated —
    // replacing it with a shorter list is what made the card jump.
    // After a focus-area change the old steps are out of date: show the
    // loading state until the new plan arrives, instead of flashing old steps.
    setState((s) => (dirty
      ? { data: [], loading: true, generating: true }
      : { data: rows.length ? sortRecs(rows) : s.data, loading: false, generating: true }));
    const language = i18n.language;
    try {
      // `dirty` means a selection was just edited elsewhere — the edge
      // function's own cache check (keyed only on `force`/custom text/a
      // newer check-in) has no idea the client-side flag exists, so without
      // forcing it here it happily serves back the pre-edit cached plan.
      const ask = { force: dirty, local_hour: new Date().getHours() };
      const fresh = dirty ? await makePlan({ ...ask, language }) : await planFor(user.id, language, ask, rows);
      // The language was changed again while this was on its way: that request shows its own answer.
      if (i18n.language !== language) return;
      planCache.set(planCacheKey(user.id, today), fresh);
      planFetchedAt.set(planCacheKey(user.id, today), Date.now());
      setState({ data: fresh, loading: false, generating: false });
      clearFocusPlanDirty();
    } catch (e) {
      console.warn("[useFocusActionPlan] generate failed", e);
      setState((s) => ({ ...s, data: s.data.length ? s.data : sortRecs(rows), loading: false, generating: false, failed: true }));
    }
  }, [user?.id, i18n.language]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void load();
  }, [load]);

  // A plan regenerated in the background (e.g. from the Focus Areas screen)
  // shows up straight away, without waiting for another visit.
  useEffect(() => {
    const onReady = async () => {
      if (!user?.id) return;
      const today = todayISO();
      const { data } = await supabase.from("focus_recommendations" as any).select("*").eq("user_id", user.id).eq("focus_date", today);
      const rows = ((data as any) ?? []) as FocusRecommendation[];
      if (!rows.length) { setState((s) => ({ ...s, loading: false, generating: false, failed: true })); return; }
      const sorted = sortRecs(rows);
      planCache.set(planCacheKey(user.id, today), sorted);
      planFetchedAt.set(planCacheKey(user.id, today), Date.now());
      clearFocusPlanDirty();
      setState({ data: sorted, loading: false, generating: false });
    };
    // Focus areas just changed: old steps no longer apply, so show loading
    // until the new plan is ready instead of the stale step.
    const onChanged = () => {
      if (user?.id) { planCache.delete(planCacheKey(user.id, todayISO())); planFetchedAt.delete(planCacheKey(user.id, todayISO())); }
      setState({ data: [], loading: true, generating: true });
    };
    window.addEventListener("theralink:focus-plan-ready", onReady);
    window.addEventListener("theralink:focus-areas-changed", onChanged);
    return () => { window.removeEventListener("theralink:focus-plan-ready", onReady); window.removeEventListener("theralink:focus-areas-changed", onChanged); };
  }, [user?.id]);

  const updateStatus = useCallback(
    async (id: string, status: FocusRecommendation["status"]) => {
      // Optimistic
      setState((s) => {
        const next = s.data.map((r) => (r.id === id ? { ...r, status } : r));
        if (user?.id) planCache.set(planCacheKey(user.id, todayISO()), next);
        return { ...s, data: next };
      });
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
          void import("@/lib/interventionOutcomes")
            .then(({ logInterventionOutcome }) => logInterventionOutcome("focus_slot", user.id))
            .catch(() => {});
        }
      }
    },
    [load],
  );


  const regeneratePlan = useCallback(
    // eslint-disable-next-line react-hooks/preserve-manual-memoization -- reviewed: deps array already captures every component-scope value this closure uses (user?.id, i18n.language); everything else is a module-level import
    async (opts?: { customText?: string; lifeExperienceIds?: string[]; customEntries?: string[] }) => {
      // Every Today's Focus card (top card included) drops its old steps now.
      try { window.dispatchEvent(new CustomEvent("theralink:focus-areas-changed")); } catch { /* ignore */ }
      setState((s) => ({ ...s, generating: true }));
      try {
        const fresh = await makePlan({
            force: true,
            local_hour: new Date().getHours(),
            custom_text: opts?.customText,
            life_experiences: opts?.lifeExperienceIds,
            custom_focus_areas: opts?.customEntries,
            language: i18n.language,
        });
        const today = todayISO();
        if (user?.id) planCache.set(planCacheKey(user.id, today), fresh);
        setState({ data: fresh, loading: false, generating: false });
        clearFocusPlanDirty();
        // Re-read from the database so the card always reflects the
        // persisted plan, even if another regenerate landed concurrently.
        if (user?.id) {
          const { data: rows } = await supabase
            .from("focus_recommendations" as any)
            .select("*")
            .eq("user_id", user.id)
            .eq("focus_date", today);
          const persisted = ((rows as any) ?? []) as FocusRecommendation[];
          if (persisted.length) {
            const sorted = sortRecs(persisted);
            planCache.set(planCacheKey(user.id, today), sorted);
            setState({ data: sorted, loading: false, generating: false });
          }
        }
        try { window.dispatchEvent(new CustomEvent("theralink:focus-plan-ready")); } catch { /* ignore */ }
      } catch (e) {
        console.warn("[useFocusActionPlan] regenerate failed", e);
        try { window.dispatchEvent(new CustomEvent("theralink:focus-plan-ready")); } catch { /* ignore */ }
        setState((s) => ({ ...s, generating: false }));
      }
    },
    [user?.id, i18n.language],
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
