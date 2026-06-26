import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Loader2, Sunrise, Sun, Moon, Pencil } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useDashboardData, calculateTodayCheckedIn } from '@/hooks/useDashboardData';
import { buildTodaysPath } from '@/lib/yourPathLibrary';
import { toast } from '@/hooks/use-toast';

/**
 * Unified top-of-dashboard card that progresses through:
 *   A. "What are you carrying?" (chip selection + custom)
 *   B. "How are you feeling right now?" (mini check in)
 *   C. "Your Path Today" (3-step personalised plan)
 *
 * State is derived — no separate flag column. Replaces FirstJourneyCard +
 * DailyFocusCard + UpdateExperiencesPrompt at the top of the dashboard.
 */

type Stage = 'life_context' | 'checkin' | 'path';

interface Chip {
  key: string;
  label: string;
  // v2 id from life-experiences taxonomy this chip maps to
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

const CARD_BG = 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)';

export function YourPathTodayCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { ids, customEntries, hasAny, loading: faLoading, refresh: refreshFA } = useFocusAreas();
  const { data: dash, refetch: refetchDash } = useDashboardData();
  const todayCheckedIn = useMemo(
    () => calculateTodayCheckedIn(dash?.checkIns ?? []),
    [dash?.checkIns],
  );

  // Derived stage
  const baseStage: Stage = !hasAny ? 'life_context' : !todayCheckedIn ? 'checkin' : 'path';
  const [overrideStage, setOverrideStage] = useState<Stage | null>(null);
  const stage: Stage = overrideStage ?? baseStage;

  if (faLoading) return null;

  return (
    <section
      aria-label="Your path today"
      className="rounded-2xl border-[1.5px] border-primary/25 p-5"
      style={{ background: CARD_BG }}
    >
      <AnimatePresence mode="wait">
        {stage === 'life_context' && (
          <CarryingStage
            key="life_context"
            initialIds={ids}
            initialCustom={customEntries}
            onSaved={async () => {
              await refreshFA();
              setOverrideStage(todayCheckedIn ? 'path' : 'checkin');
            }}
          />
        )}
        {stage === 'checkin' && (
          <CheckinStage
            key="checkin"
            onEditLifeContext={() => setOverrideStage('life_context')}
            onSaved={async () => {
              await refetchDash();
              setOverrideStage('path');
            }}
            userId={user?.id ?? null}
          />
        )}
        {stage === 'path' && (
          <PathStage
            key="path"
            ids={ids}
            customEntries={customEntries}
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
      const experienceIds = CHIPS
        .filter((c) => selected.has(c.key) && c.experienceId)
        .map((c) => c.experienceId!);
      // Preserve any existing v2 ids the user previously had that aren't represented as chips
      const merged = Array.from(new Set([...initialIds, ...experienceIds]));
      const customs = selected.has('other') && customText.trim()
        ? Array.from(new Set([customText.trim().slice(0, 80), ...initialCustom]))
        : initialCustom;

      const { error } = await supabase
        .from('profiles')
        .update({
          life_experiences: merged as any,
          custom_focus_areas: customs as any,
          life_experiences_prompted_at: new Date().toISOString(),
          focus_areas_updated_at: new Date().toISOString(),
        } as any)
        .eq('id', user.id);
      if (error) throw error;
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
        <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
          <Heart className="h-5 w-5 text-primary" />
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

/* -------------------------- Stage B: Check-in -------------------------- */

function CheckinStage({
  userId,
  onSaved,
  onEditLifeContext,
}: {
  userId: string | null;
  onSaved: () => Promise<void>;
  onEditLifeContext: () => void;
}) {
  const navigate = useNavigate();
  const [mood, setMood] = useState(6);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!userId || saving) return;
    setSaving(true);
    try {
      const { error } = await (supabase as any).from('check_ins').insert({
        user_id: userId,
        mode: 'guided',
        mood_int: Math.max(1, Math.min(10, Math.round(mood))),
        stress_int: Math.max(1, Math.min(10, Math.round(11 - mood))),
        reflection_text: note.trim() ? note.trim().slice(0, 200) : null,
      });
      if (error) throw error;
      await onSaved();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: "Couldn't save check in",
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
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow" style={{ color: '#4a7c6a' }}>Quick check in</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              How are you feeling <em className="text-gold not-italic italic">right now?</em>
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onEditLifeContext}
          className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 shrink-0"
        >
          <Pencil className="h-3 w-3" /> Edit
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>Heavy</span>
          <span className="text-base font-semibold text-foreground">{mood}/10</span>
          <span>Light</span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={mood}
          onChange={(e) => setMood(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>

      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value.slice(0, 200))}
        placeholder="One line about today (optional)"
        className="w-full rounded-lg border border-border/60 bg-background/80 px-3 py-2 text-sm mb-3 focus:outline-none focus:border-primary"
        maxLength={200}
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={handleSubmit}
          className="flex-1 inline-flex items-center justify-between gap-3 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <span>{saving ? 'Saving…' : 'Continue to your path'}</span>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => navigate('/check-in')}
          className="text-xs text-muted-foreground hover:text-foreground px-2 py-2 whitespace-nowrap"
        >
          Full check in
        </button>
      </div>
    </motion.div>
  );
}

/* -------------------------- Stage C: Path -------------------------- */

const WHEN_ICONS: Record<'Right now' | 'Later today' | 'Tonight', JSX.Element> = {
  'Right now': <Sunrise className="h-4 w-4" />,
  'Later today': <Sun className="h-4 w-4" />,
  Tonight: <Moon className="h-4 w-4" />,
};

function PathStage({
  ids,
  customEntries,
  onEditLifeContext,
}: {
  ids: string[];
  customEntries: string[];
  onEditLifeContext: () => void;
}) {
  const navigate = useNavigate();
  const { data: dash } = useDashboardData();

  const path = useMemo(() => {
    // Use the latest check in (today's if present, else most recent) to colour today's path.
    const sorted = [...(dash?.checkIns ?? [])].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    const today = new Date().toDateString();
    const latest = sorted.find((c) => new Date(c.created_at).toDateString() === today) ?? sorted[0];

    // Memory snippets: pull the user's actual answers from recent reflections,
    // never the prompt question text. Evening Ritual stores entries as
    // "Question\nAnswer\n\nQuestion\nAnswer". We split on blank lines and keep
    // only lines that don't look like prompts. Require >5 words to qualify.
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const extractAnswers = (raw: string): string[] => {
      const blocks = raw.split(/\n{2,}/);
      const out: string[] = [];
      for (const block of blocks) {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        // Drop leading prompt-like lines (end in '?') and known labels.
        const answerLines = lines.filter(
          (l) => !l.endsWith('?') && !/^your thoughts:/i.test(l) && l !== '—',
        );
        const joined = answerLines.join(' ').replace(/\s+/g, ' ').trim();
        if (!joined) continue;
        const words = joined.split(/\s+/).filter(Boolean);
        if (words.length > 5) out.push(joined);
      }
      return out;
    };
    const memorySnippets = sorted
      .filter((c) => new Date(c.created_at).getTime() >= weekAgo)
      .flatMap((c: any) => extractAnswers((c.reflection_text || '').toString()))
      .slice(0, 3);

    return buildTodaysPath({
      lifeContext: ids,
      customLifeContext: customEntries[0],
      mood: latest?.mood_int ?? null,
      stress: latest?.stress_int ?? null,
      tags: latest?.feeling_tags ?? [],
      memorySnippets,
    });
  }, [ids, customEntries, dash?.checkIns]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow" style={{ color: '#4a7c6a' }}>Your Path Today</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              <em className="text-gold not-italic italic">{path.theme}</em>
            </h3>
            {path.memoryLine && (
              <p className="text-[12px] text-foreground/75 mt-1.5 leading-snug italic">
                {path.memoryLine}
              </p>
            )}
            <p className="text-[12px] text-muted-foreground mt-1 leading-snug">
              {path.why}
            </p>
          </div>
        </div>
      </div>

      <ul className="space-y-2">
        {path.steps.map((s, idx) => (
          <li key={`${s.when}-${idx}`}>
            <button
              type="button"
              onClick={() => navigate(s.to)}
              className="w-full flex items-center gap-3 text-left rounded-xl bg-background/60 hover:bg-background/90 border border-border/40 px-3 py-3 transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                {WHEN_ICONS[s.when]}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                  {s.when}
                </span>
                <span className="block text-sm font-medium text-foreground leading-snug">
                  {s.title}
                </span>
                <span className="block text-xs text-muted-foreground leading-snug truncate">
                  {s.sub}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onEditLifeContext}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-background/70 text-primary px-3 py-1.5 text-xs font-medium hover:bg-primary/10 transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" /> Update what I'm carrying
        </button>
      </div>
    </motion.div>
  );
}
