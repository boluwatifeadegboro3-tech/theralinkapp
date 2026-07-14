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

const COMPLETED_COPY = "You've done today's plan. See you tomorrow.";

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

/* -------------------------- Stage B: Path (unified) -------------------------- */

const SLOT_META: Record<FocusSlot, { label: string; icon: JSX.Element }> = {
  right_now: { label: 'Right now', icon: <Sunrise className="h-4 w-4" /> },
  later_today: { label: 'Later today', icon: <Sun className="h-4 w-4" /> },
  this_afternoon: { label: 'This afternoon', icon: <CloudSun className="h-4 w-4" /> },
  tonight: { label: 'Tonight', icon: <Moon className="h-4 w-4" /> },
};

const SLOT_ORDER: FocusSlot[] = ['right_now', 'later_today', 'this_afternoon', 'tonight'];

function PathStage({ onEditLifeContext }: { onEditLifeContext: () => void }) {
  const navigate = useNavigate();
  const { focus, loading: focusLoading } = useTodaysDailyFocus();
  const { data: recs, loading: recsLoading, generating, complete, skip, save, swap } = useFocusActionPlan();
  const { ids: carryingIds, customEntries: carryingCustom } = useFocusAreas();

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

  // "Chosen because" bullets — derived from the focus insight layer +
  // whatever unique reasons the action library attached to individual slots.
  const chosenBecause = useMemo(() => {
    const bullets: string[] = [];
    if (focus?.pattern_line) bullets.push(focus.pattern_line);
    if (focus?.carry_context?.continuity_note) bullets.push(focus.carry_context.continuity_note);
    if (carryingLabels.length > 0) {
      bullets.push(`you're carrying ${carryingLabels.slice(0, 3).join(', ').toLowerCase()}`);
    }
    const seen = new Set(bullets.map((b) => b.toLowerCase()));
    for (const r of recs) {
      if (!r.reason) continue;
      const key = r.reason.toLowerCase();
      if (!seen.has(key)) {
        bullets.push(r.reason);
        seen.add(key);
      }
      if (bullets.length >= 4) break;
    }
    return bullets.slice(0, 4);
  }, [focus?.pattern_line, focus?.carry_context?.continuity_note, carryingLabels, recs]);

  const bySlot = useMemo(() => {
    const map: Partial<Record<FocusSlot, FocusRecommendation>> = {};
    for (const r of recs) if (!map[r.slot]) map[r.slot] = r;
    return map;
  }, [recs]);

  const visibleSlots = SLOT_ORDER.filter((s) => bySlot[s]);
  const totalActions = visibleSlots.length;
  const doneCount = visibleSlots.reduce(
    (n, s) => (bySlot[s]?.status === 'completed' ? n + 1 : n),
    0,
  );
  const allDone = totalActions > 0 && doneCount >= totalActions;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
    >
      {/* Header: theme + compassionate opener */}
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'rgba(74,124,106,0.10)' }}
        >
          <TheralinkLogo size="sm" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="eyebrow" style={{ color: SAGE }}>Today's Focus</p>
          <h3 className="font-display font-light text-lg leading-tight text-foreground">
            <em className="not-italic italic" style={{ color: SAGE }}>
              {focus?.theme || (focusLoading ? 'Shaping today for you…' : 'Coming back to yourself today')}
            </em>
          </h3>
          {focus?.opening_line && (
            <p className="text-[13px] mt-1.5 leading-snug text-muted-foreground">
              {focus.opening_line}
            </p>
          )}
        </div>
      </div>

      {/* Carrying chips (editable) */}
      {carryingLabels.length > 0 && (
        <button
          type="button"
          onClick={onEditLifeContext}
          className="w-full flex flex-wrap items-center gap-1.5 mb-3 rounded-lg px-2 py-1.5 -mx-2 text-left transition-colors"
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

      {/* Chosen because */}
      {chosenBecause.length > 0 && (
        <div
          className="rounded-xl px-3 py-2.5 mb-3"
          style={{ background: 'rgba(74,124,106,0.05)', border: '1px solid rgba(74,124,106,0.14)' }}
        >
          <p className="text-[11px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: SAGE }}>
            Chosen because
          </p>
          <ul className="space-y-0.5">
            {chosenBecause.map((b, i) => (
              <li key={i} className="text-[12.5px] text-foreground/85 leading-snug flex gap-1.5">
                <span aria-hidden style={{ color: SAGE }}>•</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Progress */}
      {totalActions > 0 && (
        <div className="flex items-center justify-between mb-2.5">
          <p className="text-[12px] font-medium text-foreground/80">
            Progress · <span style={{ color: SAGE }}>{doneCount}/{totalActions}</span> actions
          </p>
          {generating && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        </div>
      )}

      {allDone && (
        <div
          className="flex items-center gap-3 rounded-xl px-3 py-3 mb-2"
          style={{ background: 'rgba(74,124,106,0.08)', border: '1px solid rgba(74,124,106,0.18)' }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ background: SAGE }}
          >
            <Check className="h-4 w-4 text-primary-foreground" />
          </span>
          <p className="text-sm leading-snug text-foreground">{COMPLETED_COPY}</p>
        </div>
      )}

      {/* Action slots */}
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {visibleSlots.map((slot) => {
            const r = bySlot[slot]!;
            const meta = SLOT_META[slot];
            const done = r.status === 'completed';
            const skipped = r.status === 'skipped';
            const saved = r.status === 'saved';
            return (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="rounded-xl px-3 py-3"
                style={{
                  background: done ? 'rgba(74,124,106,0.05)' : 'rgba(74,124,106,0.08)',
                  border: `1px solid ${done ? 'rgba(74,124,106,0.35)' : 'rgba(74,124,106,0.16)'}`,
                  opacity: skipped ? 0.6 : 1,
                }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      background: done ? SAGE : 'rgba(74,124,106,0.14)',
                      color: done ? '#f7f4ef' : SAGE,
                    }}
                  >
                    {done ? <Check className="h-4 w-4" /> : meta.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: SAGE }}>
                      {meta.label}
                    </p>
                    <p
                      className={`text-sm font-medium leading-snug text-foreground ${
                        done ? 'opacity-60 line-through' : ''
                      }`}
                    >
                      {r.title}
                    </p>
                    {r.body && !done && (
                      <p className="text-[12.5px] mt-0.5 text-foreground/75 leading-snug">{r.body}</p>
                    )}
                  </div>
                </div>

                {/* Action row */}
                <div className="flex items-center gap-1.5 mt-2.5 flex-wrap pl-12">
                  {!done && !skipped && (
                    <>
                      <button
                        type="button"
                        onClick={() => complete(r.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-medium"
                        style={{ background: SAGE, color: '#fff' }}
                      >
                        <Check className="h-3 w-3" /> Done
                      </button>
                      {r.route && (
                        <button
                          type="button"
                          onClick={() => {
                            complete(r.id);
                            navigate(r.route!);
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-medium border"
                          style={{ borderColor: 'rgba(74,124,106,0.35)', color: SAGE, background: 'transparent' }}
                        >
                          Open <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => skip(r.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" /> Skip
                      </button>
                      <button
                        type="button"
                        onClick={() => swap(r.slot)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <RefreshCw className="h-3 w-3" /> Swap
                      </button>
                      <button
                        type="button"
                        onClick={() => save(r.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <Bookmark className="h-3 w-3" /> Save
                      </button>
                    </>
                  )}
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: SAGE }}>
                      <Check className="h-3 w-3" /> Completed
                    </span>
                  )}
                  {skipped && (
                    <button
                      type="button"
                      onClick={() => swap(r.slot)}
                      className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
                    >
                      <RefreshCw className="h-3 w-3" /> Try a different one
                    </button>
                  )}
                  {saved && !done && (
                    <span className="text-[12px] text-muted-foreground">Saved for later</span>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>

        {recsLoading && visibleSlots.length === 0 && (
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


