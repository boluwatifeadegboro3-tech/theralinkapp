import { localTimezone } from '@/lib/localTimezone';
import type { ReactNode } from "react";
import { BrandLoader } from '@/components/BrandLoader';
import { orderFocusSteps, interleaveByArea, nextFocusStep } from '@/lib/focusStepOrder';
import { invokeFn } from "@/lib/invokeFn";
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Sunrise, Sun, CloudSun, Moon, Pencil, X, MessageCircle, UserRound, Compass, TrendingUp } from 'lucide-react';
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
import { noticeWriting } from '@/lib/crisisWatch';
import focusStones from '@/assets/focus-stones.webp';



/**
 * Top-of-dashboard card. Two derived stages:
 *   A. "What are you carrying?". only when the user has no focus areas yet.
 *   B. "Today's Focus". three directive steps for Right now / Later today / Tonight.
 *
 * The quick-check-in mini-card was removed: users don't need to check in to see
 * their daily focus, and the dedicated /check-in page still exists for full check ins.
 */

type Stage = 'life_context' | 'context' | 'path';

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

/** A line this short says nothing Today's focus could build a step from. */
const MIN_CONTEXT = 3;
const MAX_CONTEXT = 300;
const hasContext = (text: string | undefined) => (text?.trim().length ?? 0) >= MIN_CONTEXT;
/** At most this many areas are asked about in one go; the rest can be added under Focus areas. */
const MAX_ASKED = 3;

type CarryingItem = { id: string; label: string; custom: boolean };

/** The chosen focus areas that still exist, each once, with the name shown for it. */
function carryingItemsOf(t: (key: string) => string, ids: string[], customs: string[]): CarryingItem[] {
  const items: CarryingItem[] = [];
  for (const id of ids) {
    const chip = CHIPS.find((c) => c.experienceId === id);
    if (chip) items.push({ id, label: t(`todaysFocus.carrying.chips.${chip.key}`), custom: false });
    else if (isKnownExperienceId(id)) items.push({ id, label: focusAreaLabel(t as never, id), custom: false });
  }
  for (const c of customs) if (c) items.push({ id: c, label: c, custom: true });
  const seen = new Set<string>();
  return items.filter((i) => (seen.has(i.label) ? false : (seen.add(i.label), true)));
}

/** Saves what was written about the areas and has today's steps written again from it. */
async function saveContextAndRebuild(userId: string, language: string, change: {
  ids: string[]; customs: string[]; written: Record<string, string>;
  /** True when the areas themselves were chosen just now, so earlier notes on other areas go. */
  replaceAreas: boolean;
}) {
  const { data: current, error: readError } = await supabase.from('profiles').select('focus_area_context').eq('id', userId).maybeSingle();
  if (readError) throw readError;
  const stored = (current as { focus_area_context?: unknown } | null)?.focus_area_context;
  const before: Record<string, string> = {};
  if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
    for (const [key, value] of Object.entries(stored)) {
      if (typeof value === 'string' && value.trim() && (!change.replaceAreas || key === '__my_day')) before[key] = value;
    }
  }
  const { data: updated, error } = await supabase
    .from('profiles')
    .update({
      ...(change.replaceAreas ? {
        life_experiences: change.ids as any,
        custom_focus_areas: change.customs as any,
        life_experiences_prompted_at: new Date().toISOString(),
      } : {}),
      focus_area_context: { ...before, ...change.written } as any,
      focus_areas_updated_at: new Date().toISOString(),
    } as any)
    .eq('id', userId)
    .select('id');
  if (error) throw error;
  if (!updated?.length) throw new Error('not saved');
  noticeWriting(change.written);

  // Mark today's cached plan stale so a returning person does not see the
  // steps written before they said what is happening.
  try {
    localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
  } catch { /* ignore */ }

  // Write the steps again before the plan is shown, so it opens on steps
  // shaped by these words.
  await invokeFn('generate-focus-plan', {
    force: true,
    local_hour: new Date().getHours(), timezone: localTimezone(),
    custom_text: change.customs[0],
    life_experiences: change.ids,
    custom_focus_areas: change.customs,
    language,
  });
  supabase.functions.invoke('update-intelligence-profile', { body: {} }).catch(() => {});
}

export function YourPathTodayCard() {
  const { t } = useTranslation('dashboard');
  const { ids, customEntries, context, hasAny, loading: faLoading, refresh: refreshFA } = useFocusAreas();

  // Today's focus is only written from what the person said is happening, so
  // someone who chose areas without saying anything about them is asked first.
  const toAsk = useMemo(() => carryingItemsOf(t, ids, customEntries).slice(0, MAX_ASKED), [t, ids, customEntries]);
  const needsContext = hasAny && context !== null && toAsk.length > 0
    && ![...ids, ...customEntries].some((key) => hasContext(context[key]));
  const baseStage: Stage = !hasAny ? 'life_context' : needsContext ? 'context' : 'path';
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
            initialContext={context ?? {}}
            onSaved={async () => {
              await refreshFA();
              setOverrideStage('path');
            }}
          />
        )}
        {stage === 'context' && (
          <ContextStage
            key="context"
            areas={toAsk}
            ids={ids}
            customs={customEntries}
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

/* ---------------------- "What is happening with it?" ---------------------- */

/** One area and one required question about it. Slides in from the right. */
function ContextAsk({ area, value, onChange, position, onBack, primary, secondary, busy, autoFocus }: {
  area: string;
  value: string;
  onChange: (text: string) => void;
  /** "2 of 3" when several areas are asked about. */
  position?: string;
  onBack?: () => void;
  primary: { label: string; onClick: () => void };
  secondary?: { label: string; onClick: () => void } | null;
  busy: boolean;
  autoFocus?: boolean;
}) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const reduce = useReducedMotion();
  const fieldId = useId();
  const ready = hasContext(value);
  return (
    <motion.div
      initial={{ opacity: 0, x: reduce ? 0 : 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduce ? 0 : -32 }}
      transition={{ duration: duration.base, ease: easeSnap }}
    >
      {(onBack || position) && (
        <div className="-ml-2 -mt-2 mb-2 flex min-h-11 items-center justify-between gap-3">
          {onBack ? (
            <button type="button" onClick={onBack} disabled={busy} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-[14.5px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />{say('Back')}
            </button>
          ) : <span />}
          {position && <span className="text-[13.5px] tabular-nums text-muted-foreground">{position}</span>}
        </div>
      )}
      <p className="eyebrow break-words" style={{ color: SAGE }}>{truncateLabel(area, 60)}</p>
      <label htmlFor={fieldId} className="mt-1.5 block font-display text-[22px] font-light leading-tight text-foreground md:text-[26px]">
        {t('focusAreasPage.contextPlaceholder', "What's happening right now with this?")}
      </label>
      <textarea
        id={fieldId}
        value={value}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the person just tapped this topic; the box is the only thing to do next
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_CONTEXT))}
        maxLength={MAX_CONTEXT}
        rows={3}
        required
        aria-describedby={`${fieldId}-why`}
        placeholder={t('todaysFocus.carrying.customPlaceholder')}
        className="mt-4 block min-h-[104px] w-full rounded-2xl border border-border bg-background px-4 py-3 text-[16px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <p id={`${fieldId}-why`} className="mt-2.5 text-[14.5px] leading-relaxed text-muted-foreground">
        {say('Your steps for today are built from what you write here.')}
      </p>
      <button
        type="button"
        disabled={!ready || busy}
        onClick={primary.onClick}
        className="mt-5 inline-flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl bg-primary px-4 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>{busy ? t('todaysFocus.carrying.saving') : primary.label}</span>
        {busy ? <BrandLoader className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </button>
      {secondary && (
        <button type="button" disabled={!ready || busy} onClick={secondary.onClick} className="mt-2 flex min-h-11 w-full items-center justify-center rounded-xl text-[14.5px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 dark:text-foreground">
          {secondary.label}
        </button>
      )}
    </motion.div>
  );
}

/* -------------------------- Stage A: Carrying -------------------------- */

function CarryingStage({
  initialIds,
  initialCustom,
  initialContext,
  onSaved,
}: {
  initialIds: string[];
  initialCustom: string[];
  initialContext: Record<string, string>;
  onSaved: () => Promise<void>;
}) {
  const say = useSay();
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const reduce = useReducedMotion();

  // What was written about each topic, by chip. A topic counts as chosen only
  // once something is written about it.
  const [written, setWritten] = useState<Record<string, string>>(() => {
    const start: Record<string, string> = {};
    for (const c of CHIPS) {
      if (c.experienceId && initialIds.includes(c.experienceId) && hasContext(initialContext[c.experienceId])) start[c.key] = initialContext[c.experienceId];
    }
    const own = initialCustom[0];
    if (own) start.other = hasContext(initialContext[own]) ? initialContext[own] : own;
    return start;
  });
  /** The topic being written about; null shows the list of topics. */
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const chosen = CHIPS.filter((c) => hasContext(written[c.key]));
  const canContinue = chosen.length > 0;

  const closeTopic = () => {
    // Nothing written means the topic was not chosen after all.
    setWritten((prev) => {
      if (!editing || hasContext(prev[editing])) return prev;
      const next = { ...prev };
      delete next[editing];
      return next;
    });
    setEditing(null);
  };

  const handleContinue = async () => {
    if (!user || !canContinue || saving) return;
    setSaving(true);
    try {
      // Replace, don't merge. the user's current pick IS the truth.
      const experienceIds = chosen.filter((c) => c.experienceId).map((c) => c.experienceId!);
      const own = hasContext(written.other) ? written.other.trim() : '';
      const customs = own ? [own.slice(0, 80)] : [];
      const context: Record<string, string> = {};
      for (const c of chosen) if (c.experienceId) context[c.experienceId] = written[c.key].trim().slice(0, MAX_CONTEXT);
      if (own) context[customs[0]] = own.slice(0, MAX_CONTEXT);

      await saveContextAndRebuild(user.id, i18n.language, { ids: experienceIds, customs, written: context, replaceAreas: true });
      try {
        window.dispatchEvent(new CustomEvent('theralink:life-context-saved', {
          detail: { customText: customs[0], lifeExperienceIds: experienceIds, customEntries: customs },
        }));
      } catch {}

      await onSaved();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('todaysFocus.carrying.saveErrorTitle'),
        description: t('todaysFocus.carrying.pleaseTryAgain'),
      });
    } finally {
      setSaving(false);
    }
  };

  const topic = CHIPS.find((c) => c.key === editing);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {topic ? (
        <ContextAsk
          key={topic.key}
          area={t(`todaysFocus.carrying.chips.${topic.key}`)}
          value={written[topic.key] ?? ''}
          onChange={(text) => setWritten((prev) => ({ ...prev, [topic.key]: text }))}
          onBack={closeTopic}
          primary={{ label: t('todaysFocus.carrying.continue'), onClick: () => void handleContinue() }}
          secondary={{ label: say('Add another'), onClick: closeTopic }}
          busy={saving}
          autoFocus
        />
      ) : (
        <motion.div
          key="topics"
          initial={{ opacity: 0, x: reduce ? 0 : -32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduce ? 0 : -32 }}
          transition={{ duration: duration.base, ease: easeSnap }}
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <TheralinkLogo size="sm" />
            </div>
            <div className="min-w-0">
              <p className="eyebrow" style={{ color: SAGE }}>{t('todaysFocus.carrying.eyebrow')}</p>
              <h3 className="font-display text-lg font-light leading-tight text-foreground">
                <Trans i18nKey="todaysFocus.carrying.heading" t={t}>
                  What are you <em className="text-gold-ink not-italic italic">carrying?</em>
                </Trans>
              </h3>
            </div>
          </div>

          <p className="mb-5 text-[15px] leading-relaxed text-foreground/85">
            {t('todaysFocus.carrying.subtitle')}
          </p>

          <div className="mb-5 flex flex-wrap gap-2.5">
            {CHIPS.map((chip) => {
              const active = hasContext(written[chip.key]);
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEditing(chip.key)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border/60 bg-background/70 text-foreground/80 hover:border-primary/40'
                  }`}
                >
                  {active && <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />}
                  {t(`todaysFocus.carrying.chips.${chip.key}`)}
                </button>
              );
            })}
          </div>

          {canContinue && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleContinue()}
              className="inline-flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl bg-primary px-4 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{saving ? t('todaysFocus.carrying.saving') : t('todaysFocus.carrying.continue')}</span>
              {saving ? <BrandLoader className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------- Areas chosen earlier with nothing written yet ------------- */

function ContextStage({ areas, ids, customs, onSaved }: {
  areas: CarryingItem[];
  ids: string[];
  customs: string[];
  onSaved: () => Promise<void>;
}) {
  const say = useSay();
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const [written, setWritten] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const area = areas[Math.min(index, areas.length - 1)];
  const last = index >= areas.length - 1;

  const finish = async () => {
    if (!user || saving) return;
    setSaving(true);
    try {
      const context: Record<string, string> = {};
      for (const a of areas) if (hasContext(written[a.id])) context[a.id] = written[a.id].trim().slice(0, MAX_CONTEXT);
      await saveContextAndRebuild(user.id, i18n.language, { ids, customs, written: context, replaceAreas: false });
      await onSaved();
    } catch {
      toast({ variant: 'destructive', title: t('todaysFocus.carrying.saveErrorTitle'), description: t('todaysFocus.carrying.pleaseTryAgain') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      <ContextAsk
        key={area.id}
        area={area.label}
        value={written[area.id] ?? ''}
        onChange={(text) => setWritten((prev) => ({ ...prev, [area.id]: text }))}
        position={areas.length > 1 ? say('{{number}} of {{total}}', { number: index + 1, total: areas.length }) : undefined}
        onBack={index > 0 ? () => setIndex(index - 1) : undefined}
        primary={last
          ? { label: t('todaysFocus.carrying.continue'), onClick: () => void finish() }
          : { label: say('Next'), onClick: () => setIndex(index + 1) }}
        busy={saving}
      />
    </AnimatePresence>
  );
}

/* -------------------------- Stage B: Path (unified) -------------------------- */

function PathStage({ onEditLifeContext }: { onEditLifeContext: () => void }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const helpedTitles = useHelpedStepTitles();
  const navigate = useNavigate();
  const { data: recs, loading: recsLoading, generating, failed, reload, complete, regeneratePlan } = useFocusActionPlan();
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
  const carryingItems = useMemo(() => carryingItemsOf(t, carryingIds, carryingCustom), [carryingIds, carryingCustom, t]);
  const carryingLabels = carryingItems.map((i) => i.label);
  const visibleCarryingItems = carryingItems.slice(0, 3);
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const userId = user?.id;
  const removeCarrying = useCallback(async (item: { id: string; custom: boolean }) => {
    if (!userId) return;
    const nextIds = item.custom ? carryingIds : carryingIds.filter((x) => x !== item.id);
    const nextCustom = item.custom ? carryingCustom.filter((x) => x !== item.id) : carryingCustom;
    const { error } = await supabase
      .from('profiles')
      .update({ life_experiences: nextIds as any, custom_focus_areas: nextCustom as any, focus_areas_updated_at: new Date().toISOString() } as any)
      .eq('id', userId);
    if (error) { toast({ variant: 'destructive', title: t('todaysFocus.carrying.saveErrorTitle'), description: error.message }); return; }
    await refreshCarrying();
    if (nextIds.length === 0 && nextCustom.length === 0) { onEditLifeContext(); return; }
    void regeneratePlan({ lifeExperienceIds: nextIds, customEntries: nextCustom });
  }, [userId, carryingIds, carryingCustom, refreshCarrying, regeneratePlan, onEditLifeContext, t]);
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
      <div data-tour="focus-today-head" className="flex items-center justify-between gap-3 mb-4">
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
        // Never a heading with nothing under it: say the steps are being made, or that it failed.
        if (!card && generating) {
          card = <FocusTodayCard title={t('focusStepsPage.emptyPlain', 'Your steps for today are being made.')} />;
        } else if (!card && failed) {
          card = (
            <FocusTodayCard
              title={say("Today's steps could not be made.")}
              body={say('Please try again in a moment.')}
              primary={{ label: say('Try again'), onClick: () => void reload() }}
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



