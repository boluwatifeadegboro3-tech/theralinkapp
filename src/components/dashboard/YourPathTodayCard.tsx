import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Loader2, Sunrise, Sun, CloudSun, Moon, Pencil, X, RefreshCw, Bookmark } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useTodaysDailyFocus } from '@/hooks/useTodaysDailyFocus';
import { useFocusActionPlan, type FocusSlot, type FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { toast } from '@/hooks/use-toast';

// CANONICAL tool → route + sub-line. Single source of truth so the sub-line
// the user reads is GUARANTEED to match where they land. The model's `route`
// field is intentionally ignored on the client.
const TOOL_ROUTE: Record<FocusStep['tool'], string> = {
  moment: '/emergency-calm?start=grounding',
  journal: '/journal/new',
  reflect: '/reflect',
  thera_ai: '/thera',
  ritual: '/ritual/evening',
  ground: '/emergency-calm?start=grounding',
  breathe: '/emergency-calm?start=breathing',
  none: 'none',
};

const TOOL_SUBLINE: Record<FocusStep['tool'], string> = {
  moment: 'Starts a grounding moment',
  journal: 'Opens your journal',
  reflect: 'Opens Reflection Mode',
  thera_ai: 'Opens Thera AI',
  ritual: 'Opens tonight\u2019s ritual',
  ground: 'Starts the 5-4-3-2-1 grounding sequence',
  breathe: 'Starts a 60-second breathing reset',
  none: 'Take this one offline',
};

// Pre-route validator. if the instruction text contradicts the tool the
// model picked, coerce to the tool that actually matches. Cheap drift guard.
function coerceTool(instruction: string, tool: FocusStep['tool']): FocusStep['tool'] {
  const t = instruction.toLowerCase();
  if (/\b(breath|inhale|exhale|breathe|breathing)\b/.test(t)) return 'breathe';
  if (/\b(5-?4-?3-?2-?1|five senses|name.*see|grounding)\b/.test(t) && tool !== 'breathe') return 'ground';
  if (/\b(journal|write\b|write down|write it|write a line|note it)\b/.test(t)) return 'journal';
  if (/\b(reflect|reflection)\b/.test(t)) return 'reflect';
  if (/\b(tonight|wind ?down|before bed|put your phone down|9 ?pm|10 ?pm)\b/.test(t)) {
    if (tool === 'none' || tool === 'ritual') return 'ritual';
  }
  if (/\b(thera|talk it through|tell thera)\b/.test(t)) return 'thera_ai';
  return tool;
}

const COMPLETED_COPY = "You've done today's focus. See you tomorrow.";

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
  { key: 'work', label: 'Work', experienceId: 'emotionally_exhausted' },
  { key: 'family', label: 'Family', experienceId: 'conflict_with_family' },
  { key: 'loneliness', label: 'Loneliness', experienceId: 'feel_lonely' },
  { key: 'other', label: 'Something else', custom: true },
];

const SAGE = '#4a7c6a';

export function YourPathTodayCard() {
  const { ids, customEntries, hasAny, loading: faLoading, refresh: refreshFA } = useFocusAreas();

  const baseStage: Stage = !hasAny ? 'life_context' : 'path';
  const [overrideStage, setOverrideStage] = useState<Stage | null>(null);
  const stage: Stage = overrideStage ?? baseStage;

  if (faLoading) return null;

  return (
    <section
      aria-label="Today's focus"
      className="rounded-2xl p-5 text-foreground"
      style={{
        background: '#ffffff',
        borderLeft: `3px solid ${SAGE}`,
        border: '1px solid rgba(74,124,106,0.14)',
        borderLeftWidth: 3,
        borderLeftColor: SAGE,
        boxShadow: '0 1px 2px rgba(26,23,20,0.03), 0 6px 20px -12px rgba(74,124,106,0.20)',
      }}
    >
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
    </section>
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
  const { user } = useAuth();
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

      // Fire-and-forget: regenerate today's focus server-side immediately so
      // the path stage shows fresh content without waiting on cache staleness.
      supabase.functions
        .invoke('generate-todays-focus', { body: { force: true } })
        .catch(() => { /* hook will retry on mount */ });
      try { window.dispatchEvent(new CustomEvent('theralink:life-context-saved')); } catch {}

      await onSaved();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: "Couldn't save",
        description: e?.message ?? 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };


  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <TheralinkLogo size="sm" />
        </div>
        <div className="min-w-0">
          <p className="eyebrow" style={{ color: '#4a7c6a' }}>Welcome to Theralink</p>
          <h3 className="font-display font-light text-lg text-foreground leading-tight">
            What are you <em className="text-gold not-italic italic">carrying?</em>
          </h3>
        </div>
      </div>

      <p className="text-sm text-foreground/85 leading-snug mb-4">
        Pick anything that's on your mind today. We'll build the rest of the day around it.
      </p>

      <div className="flex flex-wrap gap-2 mb-3">
        {CHIPS.map((chip) => {
          const active = selected.has(chip.key);
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => toggle(chip.key)}
              className={`px-3.5 py-2 rounded-full text-sm transition-all border ${
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background/70 text-foreground/80 border-border/60 hover:border-primary/40'
              }`}
            >
              {active && <Check className="h-3.5 w-3.5 inline -mt-0.5 mr-1" />}
              {chip.label}
            </button>
          );
        })}
      </div>

      {selected.has('other') && (
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value.slice(0, 80))}
          placeholder="In your own words…"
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
        <span>{saving ? 'Saving…' : 'Continue'}</span>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
      </button>
    </motion.div>
  );
}

/* -------------------------- Stage B: Path -------------------------- */

const WHEN_ICONS: Record<FocusStepWhen, JSX.Element> = {
  'Right now': <Sunrise className="h-4 w-4" />,
  'Later today': <Sun className="h-4 w-4" />,
  Tonight: <Moon className="h-4 w-4" />,
};

function completionKey(date: string) {
  return `theralink:focus-completed:${date}`;
}

function loadCompleted(date: string): Set<number> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(completionKey(date));
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.filter((n: any) => typeof n === 'number') : []);
  } catch {
    return new Set();
  }
}

function saveCompleted(date: string, set: Set<number>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(completionKey(date), JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

const WHEN_TO_SLOT: Record<FocusStepWhen, 'right_now' | 'later_today' | 'tonight'> = {
  'Right now': 'right_now',
  'Later today': 'later_today',
  'Tonight': 'tonight',
};

function PathStage({ onEditLifeContext }: { onEditLifeContext: () => void }) {
  const navigate = useNavigate();
  const { focus, loading, completeStep } = useTodaysDailyFocus();
  const { ids: carryingIds, customEntries: carryingCustom } = useFocusAreas();
  const focusDate = focus?.focus_date ?? new Date().toISOString().slice(0, 10);

  const carryingLabels = useMemo(() => {
    const labels: string[] = [];
    for (const id of carryingIds) {
      const chip = CHIPS.find((c) => c.experienceId === id);
      if (chip) labels.push(chip.label);
      else labels.push(id.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()));
    }
    for (const c of carryingCustom) if (c) labels.push(c);
    return Array.from(new Set(labels));
  }, [carryingIds, carryingCustom]);

  // Completion state comes from the server (focus.completions), with a
  // localStorage fallback for offline / pre-sync scenarios.
  const serverCompletedSlots = useMemo(
    () => new Set((focus?.completions ?? []).map((c) => c.slot)),
    [focus?.completions],
  );

  const [localCompleted, setLocalCompleted] = useState<Set<number>>(() => loadCompleted(focusDate));
  useEffect(() => {
    setLocalCompleted(loadCompleted(focusDate));
  }, [focusDate]);

  const isDone = (idx: number, when: FocusStepWhen) =>
    serverCompletedSlots.has(WHEN_TO_SLOT[when]) || localCompleted.has(idx);

  const markComplete = (idx: number, when: FocusStepWhen, tool: FocusStep['tool']) => {
    // Local fallback so offline / slow-network users still see the tick.
    setLocalCompleted((prev) => {
      if (prev.has(idx)) return prev;
      const next = new Set(prev);
      next.add(idx);
      saveCompleted(focusDate, next);
      return next;
    });
    void completeStep({ slot: WHEN_TO_SLOT[when], tool_used: tool });
  };

  const steps = focus?.steps ?? [];
  const doneCount = steps.reduce((n, s, i) => (isDone(i, s.when) ? n + 1 : n), 0);
  const allDone = steps.length === 3 && doneCount >= 3;

  if (allDone) {
    return (
      <motion.div
        key="done"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-3 rounded-xl px-3 py-3"
        style={{ background: 'rgba(74,124,106,0.08)', border: '1px solid rgba(74,124,106,0.18)' }}
      >
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ background: SAGE }}
        >
          <Check className="h-4 w-4 text-primary-foreground" />
        </span>
        <p className="text-sm leading-snug text-foreground">
          {COMPLETED_COPY}
        </p>
      </motion.div>
    );
  }


  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(74,124,106,0.10)' }}
          >
            <TheralinkLogo size="sm" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow" style={{ color: SAGE }}>Today's Focus</p>
            <h3 className="font-display font-light text-lg leading-tight text-foreground">
              <em className="not-italic italic" style={{ color: SAGE }}>
                {focus?.theme || (loading ? 'Shaping today for you…' : 'Coming back to yourself today')}
              </em>
            </h3>
            {focus?.opening_line && (
              <p className="text-[13px] mt-1.5 leading-snug text-muted-foreground">
                {focus.opening_line}
              </p>
            )}
            {focus?.pattern_line && (
              <p className="text-[12px] mt-1 leading-snug italic" style={{ color: SAGE }}>
                {focus.pattern_line}
              </p>
            )}
            {focus?.carry_context?.continuity_note && (
              <p className="text-[12px] mt-1 leading-snug italic" style={{ color: SAGE }}>
                {focus.carry_context.continuity_note}
              </p>
            )}

          </div>
        </div>
      </div>


      {carryingLabels.length > 0 && (
        <button
          type="button"
          onClick={onEditLifeContext}
          className="w-full flex flex-wrap items-center gap-1.5 mb-3 rounded-lg px-2 py-1.5 -mx-2 text-left transition-colors"
          style={{ background: 'transparent' }}
          aria-label="Update what you are carrying"
        >
          <span className="text-[11px] uppercase tracking-wider font-semibold mr-1" style={{ color: SAGE }}>
            Carrying
          </span>
          {carryingLabels.map((label) => (
            <span
              key={label}
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px]"
              style={{ background: 'rgba(74,124,106,0.10)', border: '1px solid rgba(74,124,106,0.22)', color: '#1e3a2f' }}
            >
              {label}
            </span>
          ))}
        </button>
      )}




      <ul className="space-y-2">
        {steps.map((s, idx) => {
          const done = isDone(idx, s.when);
          const safeTool = coerceTool(s.instruction, s.tool);
          const rawRoute = TOOL_ROUTE[safeTool];
          // Never render a dead row: if the tool routes to "none", fall back to journal.
          const canonicalRoute = !rawRoute || rawRoute === 'none' ? '/journal/new' : rawRoute;
          const hasRoute = true;
          return (
            <li key={`${s.when}-${idx}`}>
              <button
                type="button"
                onClick={() => {
                  markComplete(idx, s.when, safeTool);
                  // Pass slot context to Thera so the chat opens continuing this focus step.
                  if (safeTool === 'thera_ai') {
                    const slotKey = s.when === 'Right now'
                      ? 'right_now'
                      : s.when === 'Later today'
                        ? 'later_today'
                        : 'tonight';
                    navigate(`${canonicalRoute}?from=${slotKey}`);
                  } else {
                    navigate(canonicalRoute);
                  }
                }}

                className="tap w-full flex items-center gap-3 text-left rounded-xl px-3 py-3 transition-colors"
                style={{
                  background: done
                    ? 'rgba(74,124,106,0.05)'
                    : 'rgba(74,124,106,0.08)',
                  border: '1px solid rgba(74,124,106,0.16)',
                }}
              >
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: done ? SAGE : 'rgba(74,124,106,0.14)', color: done ? '#f7f4ef' : SAGE }}
                >
                  {done ? <Check className="h-4 w-4" /> : WHEN_ICONS[s.when]}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider font-semibold" style={{ color: SAGE }}>
                    {s.when}
                  </span>
                  <span
                    className={`block text-sm font-medium leading-snug text-foreground ${
                      done ? 'opacity-60 line-through' : ''
                    }`}
                  >
                    {s.instruction}
                  </span>
                  <span className="block text-[11.5px] mt-0.5 text-muted-foreground">
                    {done ? 'Done' : TOOL_SUBLINE[safeTool] ?? 'Opens a tool'}
                  </span>
                </span>
                {!done && hasRoute && (
                  <ArrowRight className="h-4 w-4 shrink-0" style={{ color: SAGE, opacity: 0.6 }} />
                )}
              </button>
            </li>
          );
        })}
        {loading && steps.length === 0 && (
          <li
            className="rounded-xl px-3 py-4 text-center text-xs text-muted-foreground"
            style={{ background: 'rgba(74,124,106,0.05)', border: '1px solid rgba(74,124,106,0.14)' }}
          >
            Shaping today for you…
          </li>
        )}
      </ul>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onEditLifeContext}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
          style={{ background: 'rgba(74,124,106,0.10)', border: '1px solid rgba(74,124,106,0.22)', color: SAGE }}
        >
          <Pencil className="h-3.5 w-3.5" /> Update what I'm carrying
        </button>
      </div>

    </motion.div>
  );
}

