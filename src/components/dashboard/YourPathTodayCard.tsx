import type { ReactNode } from "react";
import { BrandLoader } from '@/components/BrandLoader';
import { orderFocusSteps, interleaveByArea, nextFocusStep } from '@/lib/focusStepOrder';
import { invokeFn } from "@/lib/invokeFn";
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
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
import { useStepToRate } from '@/hooks/useStepToRate';
import { FocusTodayCard } from '@/components/dashboard/FocusTodayCard';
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
  const say = useSay();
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
              What are you <em className="text-gold-ink not-italic italic">carrying?</em>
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

function PathStage({ onEditLifeContext }: { onEditLifeContext: () => void }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const helpedTitles = useHelpedStepTitles();
  const navigate = useNavigate();
  const { data: recs, loading: recsLoading, generating, complete, regeneratePlan } = useFocusActionPlan();
  const { ids: carryingIds, customEntries: carryingCustom, refresh: refreshCarrying } = useFocusAreas();
  const { therapistClientId, hasTherapist } = useLinkedTherapist();
  const { logCompletion } = useActionCompletion();
  const { user: pathUser } = useAuth();
  // Day one: until the first check-in, one obvious first step leads the list.
  const hasCheckedIn = useHasCheckedIn(pathUser?.id);

  // The step just finished here, with the id its answer will be saved on.
  const [justDone, setJustDone] = useState<{ title: string; completionId: Promise<string | null> } | null>(null);
  const { step: stepToRate, answer: rateStep, notNow: skipRating } = useStepToRate();
  const [someDifficult, setSomeDifficult] = useState(false);

  // Marks the recommendation complete and, separately, records it in the
  // shared wellbeing history (with the user's before-state pulled from their
  // latest check-in) so the Your Wellbeing page can learn what tends to help.
  const handleComplete = useCallback(
    (r: FocusRecommendation) => {
      complete(r.id);
      const completionId = logCompletion({
        actionTitle: r.title,
        actionSource: 'focus_recommendation',
        sourceId: r.id,
        checkinId: null,
        focusArea: r.concern ?? r.category ?? null,
        route: r.route ?? null,
      });
      setJustDone({ title: r.title, completionId });
    },
    [complete, logCompletion],
  );

  /** "It helped" (true), "Not really" (false) or "Not now" (null) on the step the card asks about. */
  const answerStep = async (helped: boolean | null) => {
    if (helped === false) setSomeDifficult(true);
    const pending = justDone;
    setJustDone(null);
    const id = pending ? await pending.completionId : stepToRate?.id;
    if (!id) return;
    if (helped === null) skipRating(id);
    else await rateStep(id, helped);
  };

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
  const allActions = useMemo(() => orderFocusSteps(recs), [recs]);
  // Home interleaves one step per focus area at a time, so every chosen area
  // shows before "See all". Shared with /focus/steps so both lists agree.
  const previewActions = useMemo(() => interleaveByArea(allActions), [allActions]);
  // Every not-yet-done step with somewhere to go — opening one of these
  // starts a sequence so finishing it there returns to the next one
  // instead of asking "how are you feeling now?" after just the first.
  const pendingStepsForSequence = useMemo(
    () => allActions.filter((r) => r.status !== 'completed' && r.status !== 'skipped' && r.route).map((r) => ({ id: r.id, route: r.route! })),
    [allActions],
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
                aria-label={say('Remove {{name}}', { name: item.label })}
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
              {say('View all')}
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





      {(() => {
        // One thing at a time: did the last step help, then the next step, then rest.
        const startHere = hasCheckedIn === false && !safetyMode;
        const next = startHere ? null : nextFocusStep(previewActions);
        const progress = safetyMode ? null : {
          done: doneCount,
          total: totalActions,
          label: t('todaysFocus.path.doneOf', '{{done}} of {{total}} done', { done: doneCount, total: totalActions }),
        };
        const asking = safetyMode ? null : justDone ?? (stepToRate ? { title: stepToRate.action_title } : null);
        const route = next?.route && !next.route.startsWith('/focus/action/') ? next.route : null;

        let card: ReactNode = null;
        if (asking) {
          card = (
            <FocusTodayCard
              eyebrow={t('todaysFocus.path.done')}
              title={t('stepCheck.question', 'Did "{{title}}" help?', { title: asking.title })}
              body={t('stepCheck.why', 'Your answer shapes the steps you get next.')}
              progress={progress}
              primary={{ label: t('stepCheck.yes', 'Yes, it helped'), onClick: () => void answerStep(true) }}
              secondary={{ label: t('stepCheck.no', 'Not really'), onClick: () => void answerStep(false) }}
              quiet={{ label: t('stepCheck.notNow', 'Not now'), onClick: () => void answerStep(null) }}
            />
          );
        } else if (startHere) {
          card = (
            <FocusTodayCard
              eyebrow={t('todaysFocus.path.startHereLabel', 'Start here · 2 min')}
              title={t('todaysFocus.path.startHereTitle', 'Check in: how are you today?')}
              body={t('todaysFocus.path.startHereBody', 'A few words and one tap. It shapes the steps below.')}
              primary={{ label: t('todaysFocus.path.start', 'Start'), onClick: () => navigate('/check-in') }}
            />
          );
        } else if (next) {
          const markDone = { label: t('todaysFocus.path.markDoneShort', 'Mark done'), ariaLabel: t('todaysFocus.path.markDoneAria', 'Mark done: {{title}}', { title: next.title }), onClick: () => handleComplete(next) };
          card = (
            <FocusTodayCard
              eyebrow={next.duration_min ? say('Now, {{minutes}} min', { minutes: next.duration_min }) : t('todaysFocus.path.next', 'Next')}
              title={next.title}
              body={next.body}
              progress={progress}
              primary={route
                ? { label: t('todaysFocus.path.start', 'Start'), onClick: () => { startRightNowSequence(pendingStepsForSequence); navigate(withRightNowMarker(route, next.id)); } }
                : markDone}
              quiet={route ? markDone : null}
            >
              {helpedTitles.has(next.title.trim().toLowerCase()) && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[13px] font-semibold">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                  {t('todaysFocus.path.helpedBefore', 'Helped you last time')}
                </p>
              )}
            </FocusTodayCard>
          );
        } else if (allDone) {
          card = (
            <FocusTodayCard
              eyebrow={progress?.label}
              title={say("That's enough for today.")}
              body={say('New steps come tomorrow.')}
              progress={progress && progress.total <= 6 ? progress : null}
              disabled={generating}
              quiet={{
                label: generating ? t('todaysFocus.path.shapingNewSteps') : t('todaysFocus.path.changeMind', 'Changed your mind? Shape more steps'),
                onClick: () => void regeneratePlan(someDifficult
                  ? { customText: say("Some of today's steps felt difficult. Suggest different approaches for the same focus.") }
                  : undefined),
              }}
            />
          );
        }
        if (!card) {
          return recsLoading ? <Skeleton aria-hidden="true" className="h-64 w-full rounded-[28px]" style={{ background: 'hsl(var(--sage) / 0.14)' }} /> : null;
        }
        return (
          <>
            {card}
            {totalActions > 1 && !safetyMode && (
              <button
                type="button"
                onClick={() => navigate('/focus/steps')}
                className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-card-border bg-card px-5 text-[15.5px] font-semibold text-forest dark:text-foreground tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {t('todaysFocus.path.seeAllStepsLong', 'See all {{count}} steps', { count: totalActions })}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </>
        );
      })()}
    </div>
  );
}



