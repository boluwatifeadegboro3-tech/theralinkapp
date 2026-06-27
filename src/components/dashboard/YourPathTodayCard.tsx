import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Loader2, Sunrise, Sun, Moon, Pencil } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useTodaysDailyFocus, type FocusStep, type FocusStepWhen } from '@/hooks/useTodaysDailyFocus';
import { toast } from '@/hooks/use-toast';

const TOOL_SUBLINE: Record<FocusStep['tool'], string> = {
  moment: 'Opens a Moment',
  journal: 'Opens your journal',
  reflect: 'Opens Reflection Mode',
  thera_ai: 'Opens Thera AI',
  ritual: 'Opens tonight\u2019s ritual',
  ground: 'Opens a breathing Moment',
  none: 'Take this one offline',
};

const COMPLETED_COPY = "You've done today's focus. See you tomorrow.";

/**
 * Top-of-dashboard card. Two derived stages:
 *   A. "What are you carrying?" — only when the user has no focus areas yet.
 *   B. "Today's Focus" — three directive steps for Right now / Later today / Tonight.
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

const CARD_BG = 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)';

export function YourPathTodayCard() {
  const { ids, customEntries, hasAny, loading: faLoading, refresh: refreshFA } = useFocusAreas();

  const baseStage: Stage = !hasAny ? 'life_context' : 'path';
  const [overrideStage, setOverrideStage] = useState<Stage | null>(null);
  const stage: Stage = overrideStage ?? baseStage;

  if (faLoading) return null;

  return (
    <section
      aria-label="Today's focus"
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
      const experienceIds = CHIPS
        .filter((c) => selected.has(c.key) && c.experienceId)
        .map((c) => c.experienceId!);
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

function PathStage({ onEditLifeContext }: { onEditLifeContext: () => void }) {
  const navigate = useNavigate();
  const { focus, loading } = useTodaysDailyFocus();

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <TheralinkLogo size="sm" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow" style={{ color: '#4a7c6a' }}>Today's Focus</p>
            <h3 className="font-display font-light text-lg text-foreground leading-tight">
              <em className="text-gold not-italic italic">
                {focus?.theme || (loading ? 'Shaping today for you…' : 'Coming back to yourself today')}
              </em>
            </h3>
            {focus?.opening_line && (
              <p className="text-[13px] text-foreground/80 mt-1.5 leading-snug">
                {focus.opening_line}
              </p>
            )}
          </div>
        </div>
      </div>

      <ul className="space-y-2">
        {(focus?.steps ?? []).map((s, idx) => (
          <li key={`${s.when}-${idx}`}>
            <button
              type="button"
              onClick={() => {
                if (s.route && s.route !== 'none') navigate(s.route);
              }}
              disabled={!s.route || s.route === 'none'}
              className="w-full flex items-center gap-3 text-left rounded-xl bg-background/60 hover:bg-background/90 border border-border/40 px-3 py-3 transition-colors disabled:hover:bg-background/60 disabled:cursor-default"
            >
              <span className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                {WHEN_ICONS[s.when]}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                  {s.when}
                </span>
                <span className="block text-sm font-medium text-foreground leading-snug">
                  {s.instruction}
                </span>
              </span>
              {s.route && s.route !== 'none' && (
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
              )}
            </button>
          </li>
        ))}
        {loading && !focus && (
          <li className="rounded-xl border border-border/40 bg-background/40 px-3 py-4 text-center text-xs text-muted-foreground">
            Shaping today for you…
          </li>
        )}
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
