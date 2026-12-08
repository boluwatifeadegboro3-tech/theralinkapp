import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronUp, Plus, X, ArrowRight, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';

import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { duration as motionDuration, easeCalm } from '@/lib/motion';
import { Skeleton } from '@/components/ui/skeleton';
import { BringToSessionButton } from '@/components/session/BringToSessionButton';
import { isLowMoodForTopic } from '@/lib/sessionTopics';
import { acknowledgeCheckIn, SESSION_LINE } from '@/lib/checkInAcknowledgement';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { nextStepsAfterCheckIn, readNextSteps, writeNextSteps, markNextStepStarted, type NextStep } from '@/lib/checkInNextSteps';

const FOREST = 'hsl(var(--sage))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';

const FACES = [
  { emoji: '😞', key: 'rough', mood: 2, dot: 'hsl(var(--rust) / 0.55)' },
  { emoji: '🙁', key: 'low', mood: 4, dot: 'hsl(var(--rust) / 0.28)' },
  { emoji: '😐', key: 'okay', mood: 6, dot: 'hsl(var(--gold) / 0.45)' },
  { emoji: '🙂', key: 'good', mood: 8, dot: 'hsl(var(--sage-soft) / 0.7)' },
  { emoji: '😄', key: 'great', mood: 10, dot: 'hsl(var(--sage) / 0.85)' },
];

// Canonical (English) topic values. These are stored, compared and persisted
// as-is — 'Nothing specific' in particular is used as a sentinel throughout
// this component's logic — only their on-screen label is translated, via
// TOPIC_LABEL_KEYS below.
const DEFAULT_TOPICS = ['Work', 'Sleep', 'People', 'Money', 'Health', 'Nothing specific'];
const TOPIC_LABEL_KEYS: Record<string, string> = {
  Work: 'work',
  Sleep: 'sleep',
  People: 'people',
  Money: 'money',
  Health: 'health',
  'Nothing specific': 'nothingSpecific',
};
const CUSTOM_KEY = 'theralink:checkin_topics';

/** Compact 1-5 scale used for sleep and energy, with a direction hint. */
function ScaleRow({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  options: string[];
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-label font-medium" style={{ color: INK }}>{label}</p>
        <span className="text-caption" style={{ color: INK_SOFT }}>{hint}</span>
      </div>
      <div className="mt-2.5 grid grid-cols-5 gap-1.5">
        {options.map((opt, i) => {
          const v = i + 1;
          const active = value === v;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(v)}
              aria-pressed={active}
              className="rounded-xl px-1 py-2.5 text-caption tactile"
              style={{
                background: active ? FOREST : 'transparent',
                color: active ? 'hsl(var(--primary-foreground))' : INK_SOFT,
                border: `1px solid ${active ? FOREST : 'hsl(var(--border))'}`,
                fontWeight: active ? 600 : 400,
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}


/**
 * Today's check-in lookup is cached for the session so returning to the
 * dashboard from a feature never re-renders an empty loading block.
 */
type TodayCheckIn = { id: string | null; mood: number | null; tags: string[]; saved: boolean };
const todayCache = new Map<string, TodayCheckIn>();
const todayKey = (userId: string) => `${userId}:${new Date().toDateString()}`;

/**
 * Five-second check-in: one mood face, then what's on your mind. Writes to the
 * same check_ins table as the full flow, so streaks and progress both count it.
 */
export function QuickCheckInCard() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cacheKey = user ? todayKey(user.id) : null;
  const cached = cacheKey ? todayCache.get(cacheKey) : undefined;
  const [mood, setMood] = useState<number | null>(null);
  const [sleep, setSleep] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  // The user's own topics are remembered and shown first next time.
  const [custom, setCustom] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      return raw ? JSON.parse(raw).slice(0, 12) : [];
    } catch {
      return [];
    }
  });
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(cached?.saved ?? false);
  const { hasTherapist } = useLinkedTherapist();
  const [todayId, setTodayId] = useState<string | null>(cached?.id ?? null);
  const [todayMood, setTodayMood] = useState<number | null>(cached?.mood ?? null);
  const [todayTags, setTodayTags] = useState<string[]>(cached?.tags ?? []);
  const [checking, setChecking] = useState(!cached);
  const [expanded, setExpanded] = useState(false);
  // Sleep and energy are optional so the check-in itself stays under 30 seconds.
  const [showExtras, setShowExtras] = useState(false);
  // Steps offered straight after logging; only for the check-in just made here.
  const [nextSteps, setNextStepsState] = useState<NextStep[] | null>(() => (user ? readNextSteps(user.id)?.steps ?? null : null));
  const setNextSteps = (steps: NextStep[] | null) => {
    setNextStepsState(steps);
    if (user) writeNextSteps(user.id, steps ? { steps, started: [] } : null);
  };
  useEffect(() => {
    if (user && nextSteps === null) {
      const stored = readNextSteps(user.id);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- user resolves after first render
      if (stored) setNextStepsState(stored.steps);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);
  const cardRef = useRef<HTMLElement | null>(null);
  // The card stays open while someone reads or scrolls; it only folds when
  // they tap its own collapse button or the selected mood again.


  // In-progress answers survive leaving for the full check-in and coming back
  // without saving — the card must reappear exactly as it was left, not reset.
  const DRAFT_KEY = user ? `theralink:quick-checkin-draft:${user.id}` : null;
  const restored = useState(false);
  useEffect(() => {
    if (!DRAFT_KEY || restored[0]) return;
    restored[1](true);
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- DRAFT_KEY depends on `user`, which isn't available synchronously on first render (resolves from auth context); restoring the draft can't happen until it does, and `restored` gates this to run once
      if (typeof d.mood === 'number') setMood(d.mood);
      if (typeof d.sleep === 'number') setSleep(d.sleep);
      if (typeof d.energy === 'number') setEnergy(d.energy);
      if (Array.isArray(d.tags)) setTags(d.tags);
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DRAFT_KEY]);
  useEffect(() => {
    if (!DRAFT_KEY || !restored[0]) return;
    try {
      if (mood === null && tags.length === 0 && sleep === null && energy === null && !expanded) {
        sessionStorage.removeItem(DRAFT_KEY);
      } else {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ mood, sleep, energy, tags, expanded }));

      }
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DRAFT_KEY, mood, sleep, energy, tags, expanded]);

  // A check-in already logged today keeps the card in its "logged" state for
  // the rest of the day, even across refreshes and navigation. The result is
  // cached per user/day and the lookup always settles, so coming back to the
  // dashboard never leaves an empty loading block behind.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bails out of the fetch lifecycle when there's nothing to check; `checking` tracks that lifecycle, not a value derivable from props during render
    if (!user || !cacheKey) { setChecking(false); return; }
    let cancelled = false;
    (async () => {
      try {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const { data, error } = await supabase
          .from('check_ins')
          .select('id, mood_int, feeling_tags, created_at')
          .eq('user_id', user.id)
          .eq('entry_type', 'check_in')
          .gte('created_at', start.toISOString())
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (cancelled) return;
        if (error) throw error;
        const next: TodayCheckIn = data
          ? {
              id: (data as any).id,
              mood: (data as any).mood_int ?? null,
              tags: Array.isArray((data as any).feeling_tags) ? (data as any).feeling_tags : [],
              saved: true,
            }
          : { id: null, mood: null, tags: [], saved: false };
        todayCache.set(cacheKey, next);
        if (next.saved) {
          setTodayId(next.id);
          setTodayMood(next.mood);
          setTodayTags(next.tags);
          setSaved(true);
        }
      } catch (e) {
        // A failed lookup must never hide the card behind a blank placeholder.
        console.warn('quick check-in lookup failed', e);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, cacheKey]);


  const persistCustom = (next: string[]) => {
    setCustom(next);
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const topics = useMemo(() => [...custom, ...DEFAULT_TOPICS.filter((topic) => !custom.includes(topic))], [custom]);
  const topicLabel = (topic: string) =>
    TOPIC_LABEL_KEYS[topic] ? t(`quickCheckInCard.topics.${TOPIC_LABEL_KEYS[topic]}`) : topic;
  const canSave = mood !== null && !saving;
  const lowDayTags = todayTags.filter((tag) => tag !== 'nothing_specific').map((tag) => tag.replace(/_/g, ' ')).join(', ');

  const toggleTag = (tag: string) => {
    setTags((prev) => {
      if (tag === 'Nothing specific') return prev.includes(tag) ? [] : [tag];
      const without = prev.filter((t) => t !== 'Nothing specific');
      return without.includes(tag) ? without.filter((t) => t !== tag) : [...without, tag];
    });
  };

  const addCustom = () => {
    const value = draft.trim().slice(0, 60);
    if (!value) { setAdding(false); return; }
    if (!topics.some((t) => t.toLowerCase() === value.toLowerCase())) {
      persistCustom([value, ...custom].slice(0, 12));
    }
    setTags((prev) => (prev.includes(value) ? prev : [...prev.filter((t) => t !== 'Nothing specific'), value]));
    setDraft('');
    setAdding(false);
  };

  const removeCustom = (tag: string) => {
    persistCustom(custom.filter((t) => t !== tag));
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const save = async () => {
    if (!user || mood === null) return;
    setSaving(true);
    try {
      const normalised = tags.map((t) => t.toLowerCase().replace(/\s+/g, '_'));
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) throw sessionError ?? new Error('Your session has expired.');
      const { data, error } = await supabase.from('check_ins').insert({
        user_id: user.id,
        mode: 'quick',
        entry_type: 'check_in',
        mood_int: mood,
        stress_int: Math.max(1, Math.min(10, 11 - mood)),
        feeling_tags: normalised,
        sleep_quality_int: sleep,
        energy_level_int: energy,
        free_text: tags.filter((tag) => tag !== 'Nothing specific').join(', ') || null,
        needs_help_now: null,
        additional_notes: { source: 'dashboard_quick_checkin' },
      } as any).select('id').single();
      if (error) throw error;
      const newId = (data as any)?.id ?? null;
      // What's on your mind is also this check-in's life-context signal —
      // no separate step, same tap.
      if (newId && tags.some((t) => t !== 'Nothing specific')) {
        void supabase.from('check_in_dimensions').insert({
          check_in_id: newId,
          user_id: user.id,
          category: 'life_context',
          data: { tags: normalised, note: null },
          source: 'user_direct',
        });
      }
      setTodayId(newId);
      setTodayMood(mood);
      setTodayTags(normalised);
      if (cacheKey) todayCache.set(cacheKey, { id: newId, mood, tags: normalised, saved: true });
      setNextSteps(nextStepsAfterCheckIn(mood, tags));
      setSaved(true);
      try { if (DRAFT_KEY) sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      // Today's Focus steps stay fixed for the day; the check-in's own reset
      // step is shown first on the Today's Focus card instead.
      try {
        window.dispatchEvent(new CustomEvent('theralink:check-in-saved', {
          detail: { id: (data as any)?.id, customText: tags.filter((tag) => tag !== 'Nothing specific').join(', ') },
        }));
      } catch { /* ignore */ }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dashboard-data'] }),
        queryClient.invalidateQueries({ queryKey: ['journey-data'] }),
        queryClient.invalidateQueries({ queryKey: ['wellbeing-areas'] }),
        queryClient.invalidateQueries({ queryKey: ['progress-story'] }),
        queryClient.invalidateQueries({ queryKey: ['checkin-streak'] }),
      ]);
      toast({ title: t('quickCheckInCard.loggedToast') });
    } catch (e) {
      console.warn('quick check-in failed', e);
      const message = e instanceof Error ? e.message : '';
      toast({
        title: /session|jwt|auth/i.test(message)
          ? t('quickCheckInCard.sessionExpiredToast')
          : t('quickCheckInCard.saveFailedToast'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (checking) {
    return (
      <section className="rounded-2xl p-5 bg-card border border-card-border h-[92px]" aria-hidden>
        <Skeleton className="h-full w-full rounded-xl" />
      </section>
    );
  }

  return (
    // Once today's check-in exists, the card leaves the dashboard - but it
    // animates its own exit (height/opacity) first instead of vanishing via
    // a bare `return null`, so everything below it slides up smoothly
    // rather than jumping.
    <AnimatePresence mode="wait">
      {saved && nextSteps && (
        <motion.section
          key="quick-check-in-next"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
          transition={{ duration: motionDuration.base, ease: easeCalm }}
          className="rounded-3xl p-6 bg-card border border-card-border/70 overflow-hidden"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow" style={{ color: FOREST }}>{t('quickCheckInCard.nextEyebrow', 'Logged. Now a moment for you')}</p>
              {acknowledgeCheckIn(todayMood, todayTags) && (
                <p className="mt-2 text-[15px] leading-relaxed" style={{ color: INK }}>{acknowledgeCheckIn(todayMood, todayTags)}</p>
              )}
              {hasTherapist && (
                <p className="mt-1.5 text-[13px]" style={{ color: INK_SOFT }}>{SESSION_LINE}</p>
              )}
              <h2 className="mt-4 font-display text-[20px] leading-tight" style={{ color: INK }}>
                {t('quickCheckInCard.nextTitle', 'Feel a little steadier in about two minutes')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setNextSteps(null)}
              aria-label={t('quickCheckInCard.nextDismiss', 'Not now')}
              className="shrink-0 -mt-1 -mr-1 p-1.5 rounded-full hover:bg-muted tactile"
              style={{ color: INK_SOFT }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ol className="mt-4 space-y-2">
            {nextSteps.map((step, i) => (
              <motion.li
                key={step.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: motionDuration.base, ease: easeCalm, delay: 0.08 * i }}
              >
                <button
                  type="button"
                  onClick={() => { if (user) markNextStepStarted(user.id, step.id); navigate(step.route); }}
                  className="group w-full flex items-center gap-3 rounded-2xl border border-card-border/70 px-4 py-3 text-left tactile hover:bg-muted/60"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ background: i === 0 ? FOREST : 'hsl(var(--sage) / 0.12)', color: i === 0 ? 'hsl(var(--primary-foreground))' : FOREST }}
                  >
                    {i === 0 ? <Wind className="h-4 w-4" /> : <span className="text-caption font-semibold">{i + 1}</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-label font-medium" style={{ color: INK }}>
                      {t(`quickCheckInCard.steps.${step.id}.title`)}
                    </span>
                    <span className="block text-caption" style={{ color: INK_SOFT }}>
                      {t(`quickCheckInCard.steps.${step.id}.body`)} · {t('quickCheckInCard.minutes', { count: step.minutes, defaultValue: '{{count}} min' })}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" style={{ color: FOREST }} />
                </button>
              </motion.li>
            ))}
          </ol>
          {isLowMoodForTopic(todayMood) && (
            <div className="mt-4 rounded-2xl border border-card-border/70 p-4">
              <p className="text-label font-medium" style={{ color: INK }}>Want to remember this for your next session?</p>
              <BringToSessionButton
                className="mt-2"
                source="check_in"
                text={`Hard day on ${new Date().toLocaleDateString(undefined, { weekday: 'long' })}, mood ${todayMood}/10${lowDayTags ? ` (${lowDayTags})` : ''}`}
              />
            </div>
          )}
        </motion.section>
      )}
      {!saved && (
        <motion.section
          key="quick-check-in-card"
          ref={cardRef as any}
          initial={false}
          exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
          transition={{ duration: motionDuration.base, ease: easeCalm }}
          className="h-full rounded-3xl p-6 bg-card border border-card-border/70 overflow-hidden"
        >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-forest">{t('quickCheckInCard.badge', { defaultValue: 'Quick check-in · 30 sec' })}</span>
      </div>
      <h2 className="font-display text-[24px] leading-tight" style={{ color: INK }}>{t('quickCheckInCard.moodPrompt')}</h2>
      <p className="mt-1 text-[14px]" style={{ color: INK_SOFT }}>{t('checkInFlow.vitals.honest')}</p>
      <div className="mt-5 grid grid-cols-5 gap-1">
        {FACES.map((f) => {
          const active = mood === f.mood;
          return (
            <button
              key={f.mood}
              type="button"
              onClick={() => { if (active && expanded) { setExpanded(false); } else { setMood(f.mood); setExpanded(true); } }}
              aria-label={t(`quickCheckInCard.faces.${f.key}`)}
              aria-pressed={active}
              className="group flex flex-col items-center gap-2 rounded-2xl py-2 tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={`block h-12 w-12 rounded-full transition-transform duration-200 group-hover:scale-105 ${active ? 'ring-2 ring-forest ring-offset-2 ring-offset-card scale-105' : ''}`}
                style={{ background: f.dot }}
                aria-hidden="true"
              />
              <span className="text-[13px]" style={{ color: active ? FOREST : INK_SOFT, fontWeight: active ? 600 : 400 }}>
                {t(`quickCheckInCard.faces.${f.key}`)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Everything below stays folded until a mood is chosen. */}
      <AnimatePresence initial={false}>
        {mood !== null && expanded && (
      <motion.div
        key="rest"
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: motionDuration.base, ease: easeCalm }}
        style={{ overflow: 'hidden' }}
      >
      {/* 2. Topics */}
      <div className="mt-6 pt-4 border-t border-card-border/70">

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-baseline gap-3 flex-wrap">
            <p className="text-label font-medium" style={{ color: INK }}>{t('quickCheckInCard.mindPrompt')}</p>
            <span className="text-caption" style={{ color: INK_SOFT }}>{t('quickCheckInCard.chooseAtLeastOne')}</span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label={t('quickCheckInCard.collapse')}
            className="shrink-0 -mt-1 -mr-1 p-1.5 rounded-full hover:bg-muted tactile"
            style={{ color: INK_SOFT }}
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
          {topics.filter((topic) => topic !== 'Nothing specific').map((tag) => {
            const active = tags.includes(tag);
            const isCustom = custom.includes(tag);
            return (
              <div key={tag} className="relative">
                <button
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={active}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-body-xs tactile truncate"
                  style={{
                    background: active ? FOREST : 'transparent',
                    color: active ? 'hsl(var(--primary-foreground))' : INK_SOFT,
                    border: `1px solid ${active ? FOREST : 'hsl(var(--border))'}`,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate">{topicLabel(tag)}</span>
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => removeCustom(tag)}
                    aria-label={t('quickCheckInCard.removeTopic', { tag })}
                    className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-card border border-card-border text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-2">
          {(() => {
            const active = tags.includes('Nothing specific');
            return (
              <button
                type="button"
                onClick={() => toggleTag('Nothing specific')}
                aria-pressed={active}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-body-xs tactile"
                style={{
                  background: active ? FOREST : 'transparent',
                  color: active ? 'hsl(var(--primary-foreground))' : INK_SOFT,
                  border: `1px solid ${active ? FOREST : 'hsl(var(--border))'}`,
                  fontWeight: active ? 600 : 400,
                }}
              >
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                {topicLabel('Nothing specific')}
              </button>
            );
          })()}
        </div>

        <div className="mt-2">
          {adding ? (
            <input
              autoFocus
              value={draft}
              maxLength={60}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={addCustom}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); addCustom(); }
                if (e.key === 'Escape') { setDraft(''); setAdding(false); }
              }}
              placeholder={t('quickCheckInCard.addYourOwn')}
              aria-label={t('quickCheckInCard.addYourOwnTopicAriaLabel')}
              className="w-full rounded-full px-3.5 py-2.5 text-body-xs bg-transparent outline-none text-center"
              style={{ border: `1px solid ${FOREST}`, color: INK }}
            />
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-body-xs tactile"
              style={{ color: FOREST, border: '1px dashed hsl(var(--sage) / 0.45)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              {t('quickCheckInCard.addYourOwn')}
            </button>
          )}
        </div>
      </div>

      {/* 4. Log and full check-in */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="rounded-full px-5 py-2.5 text-label font-medium disabled:opacity-50"
            style={{ background: FOREST, color: 'hsl(var(--primary-foreground))' }}
          >
            {saving ? t('quickCheckInCard.saving') : t('quickCheckInCard.logIt')}
          </button>
          <button
            type="button"
            onClick={() => setShowExtras((v) => !v)}
            aria-expanded={showExtras}
            className="inline-flex items-center gap-1 text-body-xs font-medium"
            style={{ color: FOREST }}
          >
            {showExtras ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {t('quickCheckInCard.addSleepEnergy', 'Add sleep and energy (optional)')}
          </button>
        </div>
        <AnimatePresence initial={false}>
          {showExtras && (
            <motion.div
              key="extras"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: motionDuration.base, ease: easeCalm }}
              style={{ overflow: 'hidden' }}
            >
      <div className="pt-4 space-y-4">
        <ScaleRow
          label={t('quickCheckInCard.sleepQuestion')}
          hint={t('quickCheckInCard.sleepHint')}
          options={t('quickCheckInCard.sleepOptions', { returnObjects: true }) as string[]}
          value={sleep}
          onChange={setSleep}
        />
        <ScaleRow
          label={t('quickCheckInCard.energyQuestion')}
          hint={t('quickCheckInCard.energyHint')}
          options={t('quickCheckInCard.energyOptions', { returnObjects: true }) as string[]}
          value={energy}
          onChange={setEnergy}
        />
      </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-5 border-t border-card-border/70 pt-4">
          <p className="text-label font-medium" style={{ color: INK }}>{t('quickCheckInCard.exploreFurther')}</p>
          <p className="mt-1 text-body-xs leading-relaxed" style={{ color: INK_SOFT }}>
            {t('quickCheckInCard.exploreFurtherBody')}
          </p>
          <button
            type="button"
            onClick={() => {
              // Carry everything already chosen into the full check-in so
              // nothing has to be answered twice.
              const p = new URLSearchParams();
              if (mood !== null) p.set('m', String(mood));
              if (sleep !== null) p.set('s', String(sleep));
              if (energy !== null) p.set('e', String(energy));
              if (tags.length) p.set('tags', tags.join(','));
              // If today's row is already known (an earlier save this session),
              // pass it along so the full flow updates it instead of creating
              // a second row for the same day.
              if (todayId) p.set('entry', todayId);
              navigate(`/check-in${p.toString() ? `?${p}` : ''}`);
            }}
            className="mt-3 w-full rounded-full px-5 py-2.5 text-label font-medium"
            style={{ background: 'transparent', color: FOREST, border: `1px solid ${FOREST}` }}
          >
            {t('quickCheckInCard.startFullCheckIn')}
          </button>
        </div>
      </div>

      <PrivacyNote className="mt-3" />
      </motion.div>
        )}
      </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
