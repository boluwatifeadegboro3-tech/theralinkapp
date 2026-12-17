import type React from "react";
import { BrandLoader } from '@/components/BrandLoader';
import { orderForNow, slotsForHour } from '@/lib/timeOfDayFit';
import { invokeFn } from "@/lib/invokeFn";
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, ChevronRight, Sunrise, Sun, CloudSun, Moon, Pencil, X, MessageCircle, UserRound, Compass, TrendingUp } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useHasCheckedIn } from '@/hooks/useHasCheckedIn';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useFocusActionPlan, type FocusSlot, type FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useHelpedStepTitles } from '@/hooks/useHelpedStepTitles';
import { toast } from '@/hooks/use-toast';
import { FeatureExplainer } from '@/components/layout/FeatureExplainer';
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
      className={stage === 'path'
        ? 'relative text-foreground'
        : 'relative isolate overflow-hidden rounded-[28px] border border-card-border bg-card p-6 md:p-8 text-foreground shadow-[0_1px_2px_hsl(var(--foreground)/0.04),0_24px_48px_-32px_hsl(var(--forest)/0.28)]'}
    >
      {/* Calm stones photo on wider screens, faded into the card so the
          steps stay fully readable on top of it. */}
      <img
        src={focusStones}
        alt=""
        width={900}
        height={684}
        loading="lazy"
        className={`pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[46%] object-cover ${stage === 'path' ? '' : 'md:block'}`}
      />
      <div className={`pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[46%] bg-gradient-to-r from-card via-card/80 to-card/10 ${stage === 'path' ? '' : 'md:block'}`} aria-hidden="true" />
      {/* `layout` on this section animates its height smoothly when the
          stage below switches between the short CarryingStage and the
          much taller PathStage, instead of snapping. */}
      <div className={stage === 'path' ? 'relative' : 'relative md:max-w-[68%]'}>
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
  const helpedTitles = useHelpedStepTitles();
  const navigate = useNavigate();
  const { data: recs, loading: recsLoading, generating, complete, regeneratePlan } = useFocusActionPlan();
  const { ids: carryingIds, customEntries: carryingCustom, refresh: refreshCarrying } = useFocusAreas();
  const { therapistClientId, hasTherapist } = useLinkedTherapist();
  const { logCompletion, logOutcome } = useActionCompletion();
  const { user: pathUser } = useAuth();
  // Day one: until the first check-in, one obvious first step leads the list.
  const hasCheckedIn = useHasCheckedIn(pathUser?.id);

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

  // Only explicit focus-area changes reshape the plan. Check-in steps are
  // appended through acceptance, never by listening to check-in saves.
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
    window.addEventListener('theralink:life-context-saved', handler);
    return () => {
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
  // Two by default, not three — "View more steps" already surfaces the
  // rest, and the card was taking up a disproportionate share of the
  // dashboard's first screen.
  // One step per focus area at least, so no chosen area is hidden.
  const areaCount = new Set(allActions.map((r) => r.concern ?? '')).size;
  const previewCount = Math.max(2, areaCount);
  // Home shows the first few; "See all" opens the full list on /focus/steps.
  const actions = previewActions.slice(0, previewCount);
  const foldableCount = allActions.length - Math.min(previewCount, allActions.length);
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


  // Progress counts every step of the day, not just the ones on screen.
  const totalActions = allActions.length;
  const doneCount = allActions.reduce(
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
          <h3 className="font-display text-[23px] md:text-[28px] leading-tight tracking-tight text-foreground">
            {t('todaysFocus.path.titleShort', "Today's focus")}
          </h3>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {generating && <BrandLoader className="h-3.5 w-3.5 text-muted-foreground" />}
          <button
            type="button"
            onClick={() => navigate('/focus/steps')}
            className="min-h-11 whitespace-nowrap text-[13.5px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {t('todaysFocus.path.edit', 'Edit')}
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

      {/* One checklist: progress on top, every step a row with a tick, and
          the next step opened up with its Start button. */}
      {(() => {
        // The next step comes from the whole day, so a hidden unfinished step
        // still surfaces once the visible ones are done.
        const startHere = hasCheckedIn === false && !safetyMode;
        const next = startHere ? null : previewActions.find((r) => r.status !== 'completed') ?? null;
        const openRoute = (r: (typeof actions)[number]) =>
          r.route && !r.route.startsWith('/focus/action/') ? r.route : null;
        // Reads top to bottom like the day: finished steps, then the next one, then the rest.
        const rank = (r: (typeof actions)[number]) => (r.status === 'completed' ? 0 : r === next ? 1 : 2);
        const rows = (next && !actions.includes(next) ? [...actions, next] : actions)
          .map((r, i) => ({ r, i }))
          .sort((x, y) => rank(x.r) - rank(y.r) || x.i - y.i)
          .map(({ r }) => r);
        // Steps are numbered in the order they appear; the link names the next one after them.
        const stepNo = (r: (typeof rows)[number]) => rows.indexOf(r) + 1;
        const firstHidden = rows.length < allActions.length ? rows.length : -1;
        return (
          <>
            {(rows.length > 0 || startHere) && (
              <div className="overflow-hidden rounded-[22px] border border-card-border bg-card">
                {totalActions > 0 && !safetyMode && (
                  <div className="flex items-center gap-3 px-4 pb-3 pt-4 sm:px-5">
                    <span
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-border"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={totalActions}
                      aria-valuenow={doneCount}
                      aria-label={t('todaysFocus.path.progressLabel')}
                    >
                      <span
                        className="block h-full rounded-full bg-forest transition-[width] duration-300"
                        style={{ width: `${Math.round((doneCount / totalActions) * 100)}%` }}
                      />
                    </span>
                    <span className="shrink-0 text-[12.5px] text-muted-foreground">
                      {t('todaysFocus.path.doneOf', '{{done}} of {{total}} done', { done: doneCount, total: totalActions })}
                    </span>
                  </div>
                )}
                <ul>
                  {startHere && (
                    <li className="flex items-start gap-3 border-t border-border/60 bg-sage-pale/60 px-4 py-3.5 sm:px-5">
                      <span className="mt-0.5 h-6 w-6 shrink-0 rounded-full border-[1.6px] border-sage/50 bg-card" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-forest">
                          {t('todaysFocus.path.startHereLabel', 'Start here · 30 sec')}
                        </p>
                        <p className="mt-0.5 text-[16px] font-semibold leading-snug text-foreground">
                          {t('todaysFocus.path.startHereTitle', 'Check in: how are you today?')}
                        </p>
                        <p className="mt-1 text-[13.5px] leading-snug text-foreground/75">
                          {t('todaysFocus.path.startHereBody', 'Three quick taps. It shapes the steps below.')}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('/check-in')}
                          className="mt-3 flex h-11 items-center justify-center gap-1.5 rounded-full bg-forest px-6 text-[14.5px] font-semibold text-forest-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          {t('todaysFocus.path.start', 'Start')}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  )}
                  <AnimatePresence initial={false}>
                    {rows.map((r) => {
                      const done = r.status === 'completed';
                      const isNext = r === next;
                      return (
                        <motion.li
                          key={r.id}
                          layout
                          initial={false}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: duration.fast, ease: easeSnap }}
                          className={`flex items-start gap-3 border-t border-border/60 px-4 py-3.5 sm:px-5 ${isNext ? 'bg-sage-pale/60' : ''}`}
                        >
                          {done ? (
                            <span className="mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-forest text-forest-foreground" aria-hidden="true">
                              <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleComplete(r)}
                              aria-label={t('todaysFocus.path.markDoneAria', 'Mark done: {{title}}', { title: r.title })}
                              className="mt-0.5 flex h-[26px] w-[26px] items-center justify-center text-[13px] font-semibold text-forest shrink-0 rounded-full border-[1.6px] border-forest/70 bg-card transition-colors hover:border-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span aria-hidden="true">{stepNo(r)}</span>
                            </button>
                          )}
                          <div className="min-w-0 flex-1">
                            {isNext && (
                              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-forest">
                                {[t('todaysFocus.path.next', 'Next'), r.duration_min ? `${r.duration_min} min` : null].filter(Boolean).join(' · ')}
                              </p>
                            )}
                            <p className={`leading-snug ${done ? 'text-[14.5px] text-muted-foreground line-through decoration-muted-foreground/50' : isNext ? 'mt-0.5 text-[16px] font-semibold text-foreground' : 'text-[14.5px] font-medium text-foreground'}`}>
                              {r.title}
                            </p>
                            {!done && !isNext && r.duration_min ? <p className="text-[12px] text-muted-foreground">{r.duration_min} min</p> : null}
                            {isNext && helpedTitles.has(r.title.trim().toLowerCase()) && (
                              <span className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-card px-2 py-0.5 text-[11px] font-semibold text-forest">
                                <Check className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
                                {t('todaysFocus.path.helpedBefore', 'Helped you last time')}
                              </span>
                            )}
                            {isNext && r.body && <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-foreground/75">{r.body}</p>}
                            {isNext && (
                              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                                {openRoute(r) ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        startRightNowSequence(pendingStepsForSequence);
                                        navigate(withRightNowMarker(openRoute(r)!, r.id));
                                      }}
                                      className="flex h-11 items-center justify-center rounded-full bg-forest px-6 text-[14.5px] font-semibold text-forest-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                      {t('todaysFocus.path.start', 'Start')}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleComplete(r)}
                                      className="min-h-11 text-[13.5px] font-semibold text-forest hover:underline"
                                    >
                                      {t('todaysFocus.path.markDoneShort', 'Mark done')}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleComplete(r)}
                                    className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-forest px-6 text-[14.5px] font-semibold text-forest-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                  >
                                    <Check className="h-4 w-4" aria-hidden="true" /> {t('todaysFocus.path.done')}
                                  </button>
                                )}
                              </div>
                            )}
                            {done && !actionFeedback[r.id] && (
                              <div className="mt-2 flex items-center gap-1.5">
                                <span className="sr-only">{t('todaysFocus.path.didThatHelp')}</span>
                                <button type="button" onClick={() => handleActionFeedback(r, 'helpful')} className="min-h-8 rounded-full border border-card-border px-3 py-1 text-[12.5px] font-medium text-foreground hover:bg-muted">
                                  {t('todaysFocus.path.helped', 'Helped')}
                                </button>
                                <button type="button" onClick={() => handleActionFeedback(r, 'difficult')} className="min-h-8 rounded-full border border-card-border px-3 py-1 text-[12.5px] font-medium text-muted-foreground hover:bg-muted">
                                  {t('todaysFocus.path.notReally')}
                                </button>
                              </div>
                            )}
                            {done && actionFeedback[r.id] && (
                              <p className="text-[12px] text-muted-foreground">
                                {actionFeedback[r.id] === 'helpful' ? t('todaysFocus.path.helped', 'Helped') : t('todaysFocus.path.noted', 'Noted')}
                              </p>
                            )}
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                {foldableCount > 0 && !safetyMode && (
                  <button
                    type="button"
                    onClick={() => navigate('/focus/steps')}
                    className="flex min-h-12 w-full items-center justify-center gap-1.5 border-t border-border/60 text-[13.5px] font-semibold text-forest transition-colors hover:bg-muted/60"
                  >
                    {firstHidden >= 0
                      ? t('todaysFocus.path.stepAndRest', 'Step {{n}} and the rest', { n: firstHidden + 1 })
                      : t('todaysFocus.path.seeAllStepsLong', 'See all {{count}} steps', { count: allActions.length })}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {recsLoading && actions.length === 0 && (
              <div className="space-y-2" aria-hidden="true">
                <Skeleton className="h-36 w-full rounded-[22px]" style={{ background: 'hsl(var(--sage) / 0.14)' }} />
                <Skeleton className="h-12 w-full rounded-[18px]" style={{ background: 'hsl(var(--sage) / 0.10)' }} />
              </div>
            )}
          </>
        );
      })()}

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


    </div>
  );
}



