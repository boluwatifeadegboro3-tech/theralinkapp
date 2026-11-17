import type React from "react";
import { BrandLoader } from '@/components/BrandLoader';
import { orderForNow, slotsForHour } from '@/lib/timeOfDayFit';
import { invokeFn } from "@/lib/invokeFn";
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Sunrise, Sun, CloudSun, Moon, Pencil, X, MessageCircle, UserRound, Compass, TrendingUp, Target } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useFocusActionPlan, type FocusSlot, type FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { toast } from '@/hooks/use-toast';
import { FeatureExplainer } from '@/components/layout/FeatureExplainer';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { CarryingManagerDialog } from '@/components/dashboard/CarryingManagerDialog';
import { DashboardCardSkeleton } from '@/components/dashboard/DashboardCardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import { isRestingToday, setRestingToday, FOCUS_REST_EVENT } from '@/lib/focusRest';
import { startRightNowSequence, withRightNowMarker } from '@/lib/rightNowSequence';
import { duration, easeSnap } from '@/lib/motion';
import focusStones from '@/assets/focus-stones.webp';



/**
 * Top-of-dashboard card. Two derived stages:
 *   A. "What are you carrying?". only when the user has no focus areas yet.
 *   B. "Today's Focus". three directive steps for Right now / Later today / Tonight.
 *
 * The quick-check-in mini-card was removed: users don't need to check in to see
 * their daily focus, and the dedicated /check-in page still exists for full check ins.
 */

type Stage = 'life_context' | 'path';

interface Chip {
  key: string;
  label: string;
  experienceId?: string;
  custom?: boolean;
}

const CHIPS: Chip[] = [
  { key: 'anxiety', label: 'Anxiety', experienceId: 'mind_wont_switch_off' },
  { key: 'stress', label: 'Stress', experienceId: 'feel_overwhelmed' },
  { key: 'burnout', label: 'Burnout', experienceId: 'burnt_out' },
  { key: 'relationship', label: 'Relationship', experienceId: 'worried_about_relationship' },
  { key: 'grief', label: 'Grief', experienceId: 'grieving_someone' },
  { key: 'work', label: 'Work', experienceId: 'work_stressing_me' },
  { key: 'family', label: 'Family', experienceId: 'conflict_with_family' },
  { key: 'loneliness', label: 'Loneliness', experienceId: 'feel_lonely' },
  { key: 'other', label: 'Something else', custom: true },
];

const SAGE = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--forest))';
/**
 * Carrying chips and step "concern" eyebrows are meant to read as short
 * tags, but their text can be a custom carrying entry — free text up to 80
 * characters a person typed themselves — or an AI-generated concern label
 * that didn't come out as the intended 1-4 words. Truncating at render time
 * (rather than trusting the source to stay short) is what actually keeps
 * every chip/eyebrow in this card uniform no matter how long that text is;
 * the full text is still what's saved, edited, and shown in longer-form
 * copy (plan summary, reason) elsewhere in the card.
 */
function truncateLabel(text: string, max: number): string {
  const trimmed = text.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max).trimEnd()}…` : trimmed;
}
// Mirrors generate-focus-plan's MAX_CONCERNS — a technical ceiling, not a
// product-facing limit, so the warning only ever appears in the rare case
// someone selects an extreme number of focus areas.
const MAX_FOCUS_AREAS = 25;
// Inline carrying-chip preview row, superseded by "Manage focus areas" ->
// CarryingManagerDialog below. Kept disabled rather than deleted in case the
// inline preview is wanted back; a module-level flag (not a literal `false`
// in the JSX condition) keeps this from tripping no-constant-binary-expression.
const SHOW_INLINE_CARRYING_CHIPS = false;

export function YourPathTodayCard() {
  const { t } = useTranslation('dashboard');
  const { ids, customEntries, hasAny, loading: faLoading, refresh: refreshFA } = useFocusAreas();

  const baseStage: Stage = !hasAny ? 'life_context' : 'path';
  const [overrideStage, setOverrideStage] = useState<Stage | null>(null);
  const stage: Stage = overrideStage ?? baseStage;

  if (faLoading) return <DashboardCardSkeleton lines={3} />;

  return (
    <motion.section
      layout
      aria-label={t('todaysFocus.path.eyebrow')}
      className="relative isolate overflow-hidden rounded-[28px] border border-card-border bg-card p-6 md:p-8 text-foreground shadow-[0_1px_2px_hsl(var(--foreground)/0.04),0_24px_48px_-32px_hsl(var(--forest)/0.28)]"
    >
      {/* Calm stones photo on wider screens, faded into the card so the
          steps stay fully readable on top of it. */}
      <img
        src={focusStones}
        alt=""
        width={900}
        height={684}
        loading="lazy"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[46%] object-cover md:block"
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[46%] bg-gradient-to-r from-card via-card/80 to-card/10 md:block" aria-hidden="true" />
      {/* `layout` on this section animates its height smoothly when the
          stage below switches between the short CarryingStage and the
          much taller PathStage, instead of snapping. */}
      <div className="relative md:max-w-[68%]">
      <AnimatePresence mode="wait">
        {stage === 'life_context' && (
          <CarryingStage
            key="life_context"
            initialIds={ids}
            initialCustom={customEntries}
            onSaved={async () => {
              await refreshFA();
              setOverrideStage('path');
            }}
          />
        )}
        {stage === 'path' && (
          <PathStage
            key="path"
            onEditLifeContext={() => setOverrideStage('life_context')}
          />
        )}
      </AnimatePresence>
      </div>
    </motion.section>
  );
}

/* -------------------------- Stage A: Carrying -------------------------- */

function CarryingStage({
  initialIds,
  initialCustom,
  onSaved,
}: {
  initialIds: string[];
  initialCustom: string[];
  onSaved: () => Promise<void>;
}) {
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const initiallySelected = useMemo(() => {
    const set = new Set<string>();
    for (const c of CHIPS) {
      if (c.experienceId && initialIds.includes(c.experienceId)) set.add(c.key);
    }
    if (initialCustom.length > 0) set.add('other');
    return set;
  }, [initialIds, initialCustom]);

  const [selected, setSelected] = useState<Set<string>>(initiallySelected);
  const [customText, setCustomText] = useState(initialCustom[0] ?? '');
  const [saving, setSaving] = useState(false);

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const canContinue = selected.size > 0 && !(selected.has('other') && customText.trim().length === 0);

  const handleContinue = async () => {
    if (!user || !canContinue || saving) return;
    setSaving(true);
    try {
      // Replace, don't merge. the user's current pick IS the truth.
      const experienceIds = CHIPS
        .filter((c) => selected.has(c.key) && c.experienceId)
        .map((c) => c.experienceId!);
      const customs = selected.has('other') && customText.trim()
        ? [customText.trim().slice(0, 80)]
        : [];
      const eventDetail = {
        customText: customs[0],
        lifeExperienceIds: experienceIds,
        customEntries: customs,
      };

      const { error } = await supabase
        .from('profiles')
        .update({
          life_experiences: experienceIds as any,
          custom_focus_areas: customs as any,
          life_experiences_prompted_at: new Date().toISOString(),
          focus_areas_updated_at: new Date().toISOString(),
        } as any)
        .eq('id', user.id);
      if (error) throw error;

      // Mark today's cached plan stale so useFocusActionPlan's own load()
      // path (e.g. a returning user with an existing cache hit) re-fetches
      // instead of showing yesterday's plan — same key QuickCheckInCard sets
      // after a check-in.
      try {
        localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
      } catch { /* ignore */ }

      // Regenerate before switching stages so the path opens with actions
      // shaped around the new carrying tags, not yesterday's cached plan.
      await invokeFn('generate-focus-plan', {
          force: true,
          local_hour: new Date().getHours(),
          custom_text: customs[0],
          life_experiences: experienceIds,
          custom_focus_areas: customs,
          language: i18n.language,
      });
      // Refresh the shared intelligence profile so downstream surfaces see
      // the updated carrying snapshot immediately.
      supabase.functions
        .invoke('update-intelligence-profile', { body: {} })
        .catch(() => {});
      try {
        window.dispatchEvent(new CustomEvent('theralink:life-context-saved', { detail: eventDetail }));
      } catch {}


      await onSaved();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('todaysFocus.carrying.saveErrorTitle'),
        description: e?.message ?? t('todaysFocus.carrying.pleaseTryAgain'),
      });
    } finally {
      setSaving(false);
    }
  };


  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <TheralinkLogo size="sm" />
        </div>
        <div className="min-w-0">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{t('todaysFocus.carrying.eyebrow')}</p>
          <h3 className="font-display font-light text-lg text-foreground leading-tight">
            <Trans i18nKey="todaysFocus.carrying.heading" t={t}>
              What are you <em className="text-gold not-italic italic">carrying?</em>
            </Trans>
          </h3>
        </div>
      </div>

      <p className="text-sm text-foreground/85 leading-snug mb-4">
        {t('todaysFocus.carrying.subtitle')}
      </p>

      <div className="flex flex-wrap gap-2 mb-3">
        {CHIPS.map((chip) => {
          const active = selected.has(chip.key);
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => (chip.custom ? navigate('/profile/focus-areas?returnTo=/dashboard') : toggle(chip.key))}
              className={`px-3.5 py-2 rounded-full text-sm transition-all border ${
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background/70 text-foreground/80 border-border/60 hover:border-primary/40'
              }`}
            >
              {active && <Check className="h-3.5 w-3.5 inline -mt-0.5 mr-1" />}
              {t(`todaysFocus.carrying.chips.${chip.key}`)}
            </button>
          );
        })}
      </div>

      {selected.has('other') && (
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value.slice(0, 80))}
          placeholder={t('todaysFocus.carrying.customPlaceholder')}
          className="w-full rounded-lg border border-border/60 bg-background/80 px-3 py-2 text-sm mb-3 focus:outline-none focus:border-primary"
          maxLength={80}
        />
      )}

      <button
        type="button"
        disabled={!canContinue || saving}
        onClick={handleContinue}
        className="w-full inline-flex items-center justify-between gap-3 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{saving ? t('todaysFocus.carrying.saving') : t('todaysFocus.carrying.continue')}</span>
        {saving ? <BrandLoader className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
      </button>
    </div>
  );
}

/* -------------------------- Stage B: Path (unified) -------------------------- */

const SLOT_META: Partial<Record<FocusSlot, { label: string; icon: React.JSX.Element }>> = {
  right_now: { label: 'Right now', icon: <Sunrise className="h-4 w-4" /> },
  later_today: { label: 'Later today', icon: <Sun className="h-4 w-4" /> },
  this_afternoon: { label: 'This afternoon', icon: <CloudSun className="h-4 w-4" /> },
  tonight: { label: 'Tonight', icon: <Moon className="h-4 w-4" /> },
};

const SLOT_ORDER: FocusSlot[] = ['right_now', 'later_today', 'this_afternoon', 'tonight'];

/** A completed action's own "did that help?" rating — one per action, not one per day. */
type FeelingKey = 'helpful' | 'difficult';

const FEELING_TO_HELPFUL: Record<FeelingKey, boolean> = {
  helpful: true,
  difficult: false,
};

/** Named slots first in time-of-day order, then extra_N slots numerically. */
function slotRank(slot: FocusSlot): number {
  const base = SLOT_ORDER.indexOf(slot);
  if (base >= 0) return base;
  const m = /^extra_(\d+)$/.exec(slot);
  return m ? 100 + Number(m[1]) : 999;
}

function PathStage({ onEditLifeContext }: { onEditLifeContext: () => void }) {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { data: recs, loading: recsLoading, generating, complete, regeneratePlan } = useFocusActionPlan();
  const { ids: carryingIds, customEntries: carryingCustom, refresh: refreshCarrying } = useFocusAreas();
  const { therapistClientId, hasTherapist } = useLinkedTherapist();
  const { logCompletion, logOutcome } = useActionCompletion();

  // Maps a focus_recommendation id to its action_completions row id, so a
  // later per-action "did that help?" tap updates the right record.
  const [completionIds, setCompletionIds] = useState<Record<string, string>>({});
  // Per-action feedback, keyed the same way — replaces a single once-a-day
  // rating so the signal behind "what tends to help" reflects the specific
  // action, not whatever the whole day happened to feel like.
  const [actionFeedback, setActionFeedback] = useState<Record<string, FeelingKey>>({});

  // Marks the recommendation complete and, separately, records it in the
  // shared wellbeing history (with the user's before-state pulled from their
  // latest check-in) so the Your Wellbeing page can learn what tends to help.
  const handleComplete = useCallback(
    (r: FocusRecommendation) => {
      complete(r.id);
      void logCompletion({
        actionTitle: r.title,
        actionSource: 'focus_recommendation',
        sourceId: r.id,
        checkinId: null,
        focusArea: r.concern ?? r.category ?? null,
        route: r.route ?? null,
      }).then((completionId) => {
        if (completionId) setCompletionIds((prev) => ({ ...prev, [r.id]: completionId }));
      });
    },
    [complete, logCompletion],
  );

  const handleActionFeedback = useCallback(
    (r: FocusRecommendation, key: FeelingKey) => {
      setActionFeedback((prev) => ({ ...prev, [r.id]: key }));
      const completionId = completionIds[r.id];
      if (completionId) void logOutcome(completionId, { foundHelpful: FEELING_TO_HELPFUL[key] });
    },
    [completionIds, logOutcome],
  );

  // When a check-in lands OR the user updates what they're carrying,
  // re-shape today's plan around the freshest signals.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent)?.detail ?? {};
      const customText = detail.customText as string | undefined;
      void regeneratePlan({
        customText,
        lifeExperienceIds: Array.isArray(detail.lifeExperienceIds) ? detail.lifeExperienceIds : undefined,
        customEntries: Array.isArray(detail.customEntries) ? detail.customEntries : undefined,
      });
    };
    window.addEventListener('theralink:check-in-saved', handler);
    window.addEventListener('theralink:life-context-saved', handler);
    return () => {
      window.removeEventListener('theralink:check-in-saved', handler);
      window.removeEventListener('theralink:life-context-saved', handler);
    };
  }, [regeneratePlan]);


  // Only ids that still exist in the taxonomy are shown — legacy ids left on
  // old profiles were being counted too, which is what produced "+89 more".
  const carryingItems = useMemo(() => {
    const items: { id: string; label: string; custom: boolean }[] = [];
    for (const id of carryingIds) {
      const chip = CHIPS.find((c) => c.experienceId === id);
      if (chip) items.push({ id, label: t(`todaysFocus.carrying.chips.${chip.key}`), custom: false });
      else if (isKnownExperienceId(id)) items.push({ id, label: focusAreaLabel(t, id), custom: false });
    }
    for (const c of carryingCustom) if (c) items.push({ id: c, label: c, custom: true });
    const seen = new Set<string>();
    return items.filter((i) => (seen.has(i.label) ? false : (seen.add(i.label), true)));
  }, [carryingIds, carryingCustom, t]);
  const carryingLabels = carryingItems.map((i) => i.label);
  const visibleCarryingItems = carryingItems.slice(0, 3);
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const removeCarrying = useCallback(async (item: { id: string; custom: boolean }) => {
    if (!user?.id) return;
    const nextIds = item.custom ? carryingIds : carryingIds.filter((x) => x !== item.id);
    const nextCustom = item.custom ? carryingCustom.filter((x) => x !== item.id) : carryingCustom;
    const { error } = await supabase
      .from('profiles')
      .update({ life_experiences: nextIds as any, custom_focus_areas: nextCustom as any, focus_areas_updated_at: new Date().toISOString() } as any)
      .eq('id', user.id);
    if (error) { toast({ variant: 'destructive', title: t('todaysFocus.carrying.saveErrorTitle'), description: error.message }); return; }
    await refreshCarrying();
    if (nextIds.length === 0 && nextCustom.length === 0) { onEditLifeContext(); return; }
    void regeneratePlan({ lifeExperienceIds: nextIds, customEntries: nextCustom });
  }, [user?.id, carryingIds, carryingCustom, refreshCarrying, regeneratePlan, onEditLifeContext, t]);
  void i18n;
  const [carryingOpen, setCarryingOpen] = useState(false);


  // Today's Focus is a plain ordered list of actions. Time-of-day labels were
  // removed, and the plan is no longer capped at one action per slot.
  // Steps are grouped by the focus area they belong to, so the expanded list
  // reads as "this area → its steps" rather than one undifferentiated pile.
  const allActions = useMemo(() => {
    const timely = orderForNow(recs);
    const nowSlots = slotsForHour(new Date().getHours());
    const nowFirst = (r: FocusRecommendation) => (nowSlots.includes(r.slot) ? 0 : 1);
    const order = new Map<string, number>();
    [...timely]
      .sort((a, b) => nowFirst(a) - nowFirst(b) || slotRank(a.slot) - slotRank(b.slot))
      .forEach((r) => {
        const key = r.concern ?? '';
        if (!order.has(key)) order.set(key, order.size);
      });
    return [...timely].sort(
      (a, b) =>
        nowFirst(a) - nowFirst(b) ||
        (order.get(a.concern ?? '') ?? 99) - (order.get(b.concern ?? '') ?? 99) ||
        slotRank(a.slot) - slotRank(b.slot),
    );
  }, [recs]);
  // The collapsed preview interleaves one step per focus area at a time
  // (round-robin) instead of exhausting one area's steps before the next
  // area shows up at all — otherwise, with several focus areas selected,
  // only the first one would be visible until "view more" was tapped.
  const previewActions = useMemo(() => {
    const groups = new Map<string, FocusRecommendation[]>();
    const groupOrder: string[] = [];
    for (const r of allActions) {
      const key = r.concern ?? '';
      if (!groups.has(key)) { groups.set(key, []); groupOrder.push(key); }
      groups.get(key)!.push(r);
    }
    const out: FocusRecommendation[] = [];
    for (let i = 0; out.length < allActions.length; i++) {
      let addedAny = false;
      for (const key of groupOrder) {
        const item = groups.get(key)![i];
        if (item) { out.push(item); addedAny = true; }
      }
      if (!addedAny) break;
    }
    return out;
  }, [allActions]);
  // Long plans (several focus areas) stay readable: first three, then the
  // rest behind "View more steps" (which opens /focus/steps) — nothing is
  // dropped, every concern's steps are still there, just one tap away.
  const [showAllActions, setShowAllActions] = useState(false);
  // Two by default, not three — "View more steps" already surfaces the
  // rest, and the card was taking up a disproportionate share of the
  // dashboard's first screen.
  // One step per focus area at least, so no chosen area is hidden.
  const areaCount = new Set(allActions.map((r) => r.concern ?? '')).size;
  const actions = showAllActions ? allActions : previewActions.slice(0, Math.max(2, areaCount));
  const hiddenActionCount = allActions.length - actions.length;
  // Every not-yet-done step with somewhere to go — opening one of these
  // starts a sequence so finishing it there returns to the next one
  // instead of asking "how are you feeling now?" after just the first.
  const pendingStepsForSequence = useMemo(
    () => allActions.filter((r) => r.status !== 'completed' && r.status !== 'skipped' && r.route).map((r) => ({ id: r.id, route: r.route! })),
    [allActions],
  );

  const planTitle = recs.find((r) => r.plan_title)?.plan_title ?? null;
  const planSummary = recs.find((r) => r.plan_summary)?.plan_summary ?? null;
  const concerns = useMemo(
    () => Array.from(new Set(recs.map((r) => r.concern).filter(Boolean) as string[])),
    [recs],
  );
  // What today's completion message references: the concerns behind the
  // actions actually shown and completed today, not every concern the AI
  // ever generated a step for (some of which may be hidden behind "View
  // more steps" and never reached allDone in the first place).
  const completedConcerns = useMemo(
    () => Array.from(new Set(actions.map((r) => r.concern).filter(Boolean) as string[])),
    [actions],
  );

  const severity = recs.reduce((max, r) => Math.max(max, r.severity ?? 1), 1);
  const safetyMode = severity >= 4;


  const totalActions = actions.length;
  const doneCount = actions.reduce(
    (n, r) => (r.status === 'completed' ? n + 1 : n),
    0,
  );
  const allDone = totalActions > 0 && doneCount >= totalActions;

  // "What next" after the day's plan is cleared — feedback that drives it now
  // comes from each action's own per-action rating instead of one end-of-day
  // question.
  const [restingUntilTomorrow, setRestingState] = useState(() => isRestingToday(user?.id));
  useEffect(() => {
    const sync = () => setRestingState(isRestingToday(user?.id));
    sync();
    window.addEventListener(FOCUS_REST_EVENT, sync);
    return () => window.removeEventListener(FOCUS_REST_EVENT, sync);
  }, [user?.id]);
  const setRestingUntilTomorrow = (v: boolean) => { setRestingState(v); setRestingToday(user?.id, v); };
  const needsAlternatives = Object.values(actionFeedback).some((k) => k === 'difficult');
  const alternativesHint = needsAlternatives
    ? "Some of today's steps felt difficult. Suggest different approaches for the same focus."
    : undefined;

  // A fresh plan resets the "come back tomorrow" gate so it can be shown again.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restingUntilTomorrow is independently settable elsewhere (the "come back tomorrow" gate); this resets it when a fresh plan appears, not derivable purely from allDone during render
    if (!allDone && totalActions > 0 && restingUntilTomorrow) setRestingUntilTomorrow(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDone, totalActions]);

  const handleTalkToTherapist = () => {
    if (hasTherapist && therapistClientId) {
      navigate('/my-therapist');
    } else {
      navigate('/therapists');
    }
  };

  return (
    <div>
      {/* Header: theme + compassionate opener */}
      <div data-tour="focus-today-head" className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage">
            {t('todaysFocus.path.eyebrow')}
          </p>
          <h3 className="mt-2 font-display text-[26px] md:text-[30px] leading-tight tracking-tight text-foreground">
            {t('todaysFocus.path.conceptTitle', 'Small steps for today')}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('todaysFocus.path.conceptSubtitle', 'Chosen around what you told us you are carrying.')}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {generating && <BrandLoader className="h-3.5 w-3.5 text-muted-foreground" />}
          <button
            type="button"
            onClick={() => navigate('/focus/steps')}
            className="whitespace-nowrap text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {t('todaysFocus.path.manageTodaysFocus')}
          </button>
        </div>
      </div>
      {safetyMode && (
        <p className="mb-3 text-sm leading-snug text-muted-foreground">
          {t('todaysFocus.path.safetyMessage')}
        </p>
      )}

      {SHOW_INLINE_CARRYING_CHIPS && carryingLabels.length > 0 && (
        <div className="w-full flex flex-wrap items-center gap-1.5 mb-2.5 px-2 py-1.5 -mx-2">
          <span className="text-overline uppercase tracking-wider font-semibold mr-1" style={{ color: SAGE }}>
            {t('todaysFocus.path.carryingLabel')}
          </span>
          {visibleCarryingItems.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1 rounded-full pl-2.5 pr-1 py-0.5 text-caption"
              style={{ background: 'hsl(var(--sage) / 0.10)', border: '1px solid hsl(var(--sage) / 0.22)', color: 'hsl(var(--forest))' }}
            >
              <button type="button" onClick={onEditLifeContext} title={item.label.length > 28 ? item.label : undefined}>
                {truncateLabel(item.label, 28)}
              </button>
              <button
                type="button"
                onClick={() => void removeCarrying(item)}
                aria-label={`Remove ${item.label}`}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-primary/15"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {carryingLabels.length > 3 && (
            <button
              type="button"
              onClick={() => setCarryingOpen(true)}
              className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-caption font-medium text-foreground/80"
            >
              View all
            </button>
          )}
        </div>
      )}

      {carryingLabels.length > MAX_FOCUS_AREAS && (
        <p className="mb-3 text-xs leading-5 text-muted-foreground">
          {t('todaysFocus.path.manyFocusAreasNote', { count: MAX_FOCUS_AREAS })}
        </p>
      )}

      <CarryingManagerDialog
        open={carryingOpen}
        onOpenChange={setCarryingOpen}
        ids={carryingIds}
        customEntries={carryingCustom}
        onSaved={async ({ ids, customEntries }) => {
          await refreshCarrying();
          await regeneratePlan({
            lifeExperienceIds: ids,
            customEntries,
            customText: customEntries[0],
          });
        }}
      />





      {/* Progress */}
      {totalActions > 0 && !safetyMode && (
        <div className="mb-4 flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-sage/15"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalActions}
            aria-valuenow={doneCount}
            aria-label={t('todaysFocus.path.progressLabel')}
          >
            <div
              className="h-full origin-left rounded-full bg-forest transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${totalActions ? doneCount / totalActions : 0})` }}
            />
          </div>
          <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">{doneCount} / {totalActions}</span>
        </div>
      )}

      {allDone && (
        <div
          className="flex items-center gap-3 rounded-xl px-3 py-3 mb-2"
          style={{ background: 'hsl(var(--sage) / 0.08)', border: '1px solid hsl(var(--sage) / 0.18)' }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ background: SAGE }}
          >
            <Check className="h-4 w-4 text-primary-foreground" />
          </span>
          <p className="text-sm leading-snug text-foreground">
            {completedConcerns.length === 0
              ? t('todaysFocus.path.completedCopy')
              : t('todaysFocus.path.completedCopyWithConcerns', {
                  concerns:
                    completedConcerns.length === 1
                      ? completedConcerns[0]
                      : completedConcerns.length === 2
                        ? t('todaysFocus.path.completedConcernsTwo', {
                            first: completedConcerns[0],
                            second: completedConcerns[1],
                          })
                        : t('todaysFocus.path.completedConcernsMany', {
                            first: completedConcerns[0],
                            second: completedConcerns[1],
                            count: completedConcerns.length - 2,
                          }),
                })}
          </p>
        </div>
      )}

      {(() => {
        const goalActions = actions.filter((r) => r.is_goal);
        if (goalActions.length >= 0) return null;
        const goalLabel = goalActions[0].concern;
        return (
          <button
            type="button"
            onClick={() => navigate('/focus/goal')}
            className="mb-2 block text-left text-xs underline-offset-2 hover:underline"
            style={{ color: FOREST }}
          >
            {t(goalActions.length === 1 ? 'todaysFocus.path.goalStepsNoteOne' : 'todaysFocus.path.goalStepsNoteOther', {
              count: goalActions.length,
              label: goalLabel,
            })}
          </button>
        );
      })()}

      {/* Action slots */}
      <ul className="divide-y divide-border/50 border-t border-border/50">
        <AnimatePresence initial={false}>
          {actions.map((r, idx) => {
            const done = r.status === 'completed';
            const groupLabel =
              showAllActions && r.concern && r.concern !== actions[idx - 1]?.concern ? r.concern : null;
            return (
              <Fragment key={r.id}>
              {groupLabel && (
                <li className="px-4 pt-3 pb-1">
                  {r.is_goal ? (
                    <button
                      type="button"
                      onClick={() => navigate('/focus/goal')}
                      className="flex items-center gap-1 text-overline uppercase tracking-wider font-semibold underline-offset-2 hover:underline"
                      style={{ color: FOREST }}
                      title={groupLabel.length > 40 ? groupLabel : undefined}
                    >
                      <Target className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {truncateLabel(groupLabel, 40)}
                    </button>
                  ) : (
                    <p
                      className="flex items-center gap-1 text-overline uppercase tracking-wider font-semibold"
                      style={{ color: SAGE }}
                      title={groupLabel.length > 40 ? groupLabel : undefined}
                    >
                      {truncateLabel(groupLabel, 40)}
                    </p>
                  )}
                </li>
              )}
              <motion.li
                key={r.id}
                layout
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: duration.fast, ease: easeSnap }}
                onClick={(e) => { if (done) e.stopPropagation(); }}
                className="py-4"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-colors duration-300"
                    style={{
                      background: done ? 'hsl(var(--forest))' : 'hsl(var(--sage-pale))',
                      borderColor: done ? 'hsl(var(--forest))' : 'hsl(var(--sage) / 0.25)',
                      color: done ? 'hsl(var(--forest-foreground))' : 'hsl(var(--forest))',
                    }}
                  >
                    {done ? <Check className="h-4 w-4" /> : <span className="font-display text-[14px] font-medium">{idx + 1}</span>}
                  </span>
                  <div className="flex-1 min-w-0">
                    {(r.concern || r.duration_min) && (() => {
                      const full = [r.concern, r.duration_min ? `${r.duration_min} min` : null].filter(Boolean).join(' · ');
                      const short = [r.concern ? truncateLabel(r.concern, 40) : null, r.duration_min ? `${r.duration_min} min` : null].filter(Boolean).join(' · ');
                      return r.is_goal ? (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); navigate('/focus/goal'); }}
                          className="mb-1 flex items-center gap-1 text-overline uppercase tracking-wider font-semibold underline-offset-2 hover:underline"
                          style={{ color: FOREST }}
                          title={short !== full ? full : undefined}
                        >
                          <Target className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {short}
                        </button>
                      ) : (
                        <p
                          className="mb-1 flex items-center gap-1 text-overline uppercase tracking-wider font-semibold"
                          style={{ color: SAGE }}
                          title={short !== full ? full : undefined}
                        >
                          {short}
                        </p>
                      );
                    })()}
                    <p
                      className={`text-sm font-medium leading-snug text-foreground ${
                        done ? 'opacity-60 line-through' : ''
                      }`}
                    >
                      {r.title}
                    </p>
                    {r.body && !done && (
                      <p className="text-body-xs mt-1 text-foreground/75 leading-relaxed line-clamp-2">{r.body}</p>
                    )}



                  </div>
                </div>


                {/* Action row — Done only. Skip/Save were removed to keep the focus tight. */}
                <div className="flex items-center gap-1.5 mt-2.5 flex-wrap pl-11">
                  {!done && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleComplete(r)}
                        className="inline-flex min-h-8 items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-xs font-medium text-forest-foreground transition-[transform,opacity] duration-200 hover:opacity-90 active:scale-95"
                      >
                        <Check className="h-3 w-3" /> {t('todaysFocus.path.done')}
                      </button>
                      {/* resolveFocusActionRoute() always returns *some* route - a
                          real-life step with no matching feature falls back to
                          its own generic instruction workspace (/focus/action/:id),
                          which just repeats the text already shown above with a
                          Done button. "Open" only makes sense when there's an
                          actual Theralink feature behind it to open. */}
                      {r.route && !r.route.startsWith('/focus/action/') && (
                        <button
                          type="button"
                          onClick={() => {
                            startRightNowSequence(pendingStepsForSequence);
                            navigate(withRightNowMarker(r.route!, r.id));
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border"
                          style={{ borderColor: 'hsl(var(--sage) / 0.35)', color: SAGE, background: 'transparent' }}
                        >
                          {t('todaysFocus.path.open')} <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </>
                  )}
                  {done && !actionFeedback[r.id] && (
                    <>
                      <span className="inline-flex items-center gap-1 text-xs mr-1" style={{ color: SAGE }}>
                        <Check className="h-3 w-3" /> {t('todaysFocus.path.completed')}
                      </span>
                      <span className="text-caption text-muted-foreground mr-0.5">{t('todaysFocus.path.didThatHelp')}</span>
                      <button
                        type="button"
                        onClick={() => handleActionFeedback(r, 'helpful')}
                        className="rounded-full px-2.5 py-1 text-caption font-medium border"
                        style={{ borderColor: 'hsl(var(--sage) / 0.3)', color: SAGE, background: 'transparent' }}
                      >
                        {t('todaysFocus.path.yes')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleActionFeedback(r, 'difficult')}
                        className="rounded-full px-2.5 py-1 text-caption font-medium border"
                        style={{ borderColor: 'hsl(var(--sage) / 0.3)', color: 'hsl(var(--muted-foreground))', background: 'transparent' }}
                      >
                        {t('todaysFocus.path.notReally')}
                      </button>
                    </>
                  )}
                  {done && actionFeedback[r.id] && (
                    <span className="inline-flex items-center gap-1 text-xs" style={{ color: SAGE }}>
                      <Check className="h-3 w-3" /> {t('todaysFocus.path.completed')}
                      {actionFeedback[r.id] === 'helpful' && t('todaysFocus.path.helpedSuffix')}
                      {actionFeedback[r.id] === 'difficult' && t('todaysFocus.path.notedSuffix')}
                    </span>
                  )}
                </div>
              </motion.li>
              </Fragment>
            );
          })}
        </AnimatePresence>

        {hiddenActionCount > 0 && (
          <li>
            <button
              type="button"
              onClick={() => navigate('/focus/steps')}
              className="w-full rounded-xl px-3 py-2.5 text-body-xs font-medium"
              style={{ background: 'hsl(var(--sage) / 0.06)', border: '1px solid hsl(var(--sage) / 0.18)', color: SAGE }}
            >
              View {hiddenActionCount} more steps
            </button>
          </li>
        )}

        {recsLoading && actions.length === 0 && (
          <>
            {[0, 1, 2].map((i) => (
              <li
                key={`sk-${i}`}
                className="rounded-xl px-3 py-3.5 flex items-center gap-3"
                style={{ background: 'hsl(var(--sage) / 0.05)', border: '1px solid hsl(var(--sage) / 0.10)' }}
              >
                <Skeleton className="h-8 w-8 rounded-full" style={{ background: 'hsl(var(--sage) / 0.14)' }} />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-1/3" style={{ background: 'hsl(var(--sage) / 0.14)' }} />
                  <Skeleton className="h-2.5 w-2/3" style={{ background: 'hsl(var(--sage) / 0.10)' }} />
                </div>
              </li>
            ))}
          </>
        )}
      </ul>

      {/* Completion flow: Done for today → what next. Per-action feedback
          (above, on each completed row) replaces a single end-of-day rating. */}
      {allDone && !restingUntilTomorrow && (
        <div
          className="mt-3 rounded-xl p-3.5"
          style={{ background: 'hsl(var(--sage) / 0.06)', border: '1px solid hsl(var(--sage) / 0.18)' }}
        >
          <p className="text-sm font-medium text-foreground mb-1">{t('todaysFocus.path.doneForToday')}</p>
          <p className="text-label text-foreground/80 leading-snug mb-2.5">
            {t('todaysFocus.path.whatNext')}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={generating}
              onClick={() => void regeneratePlan()}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-body-xs font-medium disabled:opacity-60"
              style={{ background: SAGE, color: '#fff' }}
            >
              <ArrowRight className="h-3.5 w-3.5" />
              {generating ? t('todaysFocus.path.shapingNewSteps') : t('todaysFocus.path.continueFocus')}
            </button>
            {needsAlternatives && (
              <button
                type="button"
                disabled={generating}
                onClick={() => void regeneratePlan({ customText: alternativesHint })}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-body-xs font-medium border disabled:opacity-60"
                style={{ borderColor: 'hsl(var(--sage) / 0.35)', color: SAGE, background: 'transparent' }}
              >
                <Pencil className="h-3.5 w-3.5" /> {t('todaysFocus.path.getOtherRecommendations')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setRestingUntilTomorrow(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-body-xs font-medium border"
              style={{ borderColor: 'hsl(var(--sage) / 0.35)', color: SAGE, background: 'transparent' }}
            >
              <Moon className="h-3.5 w-3.5" /> {t('todaysFocus.path.comeBackTomorrow')}
            </button>
          </div>
          {needsAlternatives && (
            <div className="flex flex-wrap gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => navigate('/support-chat?from=focus_complete')}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-body-xs font-medium border"
                style={{ borderColor: 'hsl(var(--sage) / 0.35)', color: SAGE, background: 'transparent' }}
              >
                <MessageCircle className="h-3.5 w-3.5" /> {t('todaysFocus.path.talkToThera')}
              </button>
              <button
                type="button"
                onClick={handleTalkToTherapist}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-body-xs font-medium border"
                style={{ borderColor: 'hsl(var(--sage) / 0.35)', color: SAGE, background: 'transparent' }}
              >
                <UserRound className="h-3.5 w-3.5" />
                {hasTherapist ? t('todaysFocus.path.talkToTherapist') : t('todaysFocus.path.findTherapist')}
              </button>
            </div>
          )}
        </div>
      )}


      {allDone && restingUntilTomorrow && (
        <div
          className="mt-3 flex items-start gap-3 rounded-xl p-3.5"
          style={{ background: 'hsl(var(--forest) / 0.08)', border: '1px solid hsl(var(--sage) / 0.22)' }}
        >
          <Moon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: SAGE }} aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">{t('todaysFocus.path.restingTitle', 'Resting until tomorrow')}</p>
            <p className="mt-1 text-label text-foreground/80 leading-snug">
              {t('todaysFocus.path.restingBody', 'Stepping away and letting your body settle is part of the work. See you tomorrow.')}
            </p>
            <button
              type="button"
              onClick={() => setRestingUntilTomorrow(false)}
              className="mt-2 text-body-xs font-medium underline-offset-4 hover:underline"
              style={{ color: SAGE }}
            >
              {t('todaysFocus.path.changeMind', 'Changed your mind? Shape more steps')}
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <CrisisSupportLink label={t('todaysFocus.path.needUrgentHelp')} />
      </div>

    </div>
  );
}



