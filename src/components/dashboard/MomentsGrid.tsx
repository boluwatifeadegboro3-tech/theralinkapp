import { useNavigate } from 'react-router-dom';
import { Wind, Anchor, Cloud, Flame, HeartCrack, Waves, Moon, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth';

/**
 * MomentsGrid — the new spine of the between-sessions experience.
 *
 * Six clinically-distinct acute states. One tap, immediate tool. Zero friction.
 *
 * Adaptive: the user's `onboarding_goals` (focus areas) re-order the grid so
 * the moment most relevant to what they're actually working on shows first,
 * and certain focus areas swap in a more specific entry point (e.g. Sleep
 * gets a dedicated "I can't sleep" tile).
 */

interface Moment {
  id: string;
  icon: React.ElementType;
  label: string;
  to: string;
  /** Focus-area ids that should pin this moment to the top. */
  focusAffinity?: string[];
}

const MOMENTS: Moment[] = [
  // The four "calming" moments all land on /emergency-calm so the user always
  // sees the same "You're safe here" chooser and picks what feels right.
  { id: 'spiralling', icon: Waves, label: "I'm spiralling", to: '/emergency-calm', focusAffinity: ['anxiety', 'overthinking'] },
  { id: 'overwhelmed', icon: Cloud, label: "I'm overwhelmed", to: '/emergency-calm', focusAffinity: ['stress', 'parenting'] },
  { id: 'ground', icon: Anchor, label: 'I need to ground myself', to: '/emergency-calm', focusAffinity: ['trauma'] },
  { id: 'far-away', icon: Wind, label: 'I feel far away', to: '/emergency-calm', focusAffinity: ['depression', 'identity'] },
  // Anger goes to the therapeutic tools library for active regulation.
  { id: 'angry', icon: Flame, label: "I'm angry", to: '/tools', focusAffinity: ['anger'] },
  // Grief lands in the held-space "Sit with this" screen.
  { id: 'grieving', icon: HeartCrack, label: "I'm grieving", to: '/sit', focusAffinity: ['grief'] },
];

/** Optional swap-in moments triggered by specific focus areas. */
const ADAPTIVE_MOMENTS: Record<string, Moment> = {
  sleep: { id: 'sleepless', icon: Moon, label: "I can't sleep", to: '/emergency-calm' },
  addiction: { id: 'urge', icon: Sparkles, label: "I'm having an urge", to: '/tools' },
};

function orderForFocus(goals: string[]): Moment[] {
  const set = new Set(goals);
  // Start with the static six, then prepend any adaptive moment whose
  // focus is in the user's goals (e.g. Sleep).
  let list = [...MOMENTS];
  for (const goal of goals) {
    const adaptive = ADAPTIVE_MOMENTS[goal];
    if (adaptive && !list.some((m) => m.id === adaptive.id)) {
      list = [adaptive, ...list];
    }
  }
  // Stable sort: moments with affinity to a selected focus float up.
  return list.sort((a, b) => {
    const aMatch = a.focusAffinity?.some((f) => set.has(f)) ? 1 : 0;
    const bMatch = b.focusAffinity?.some((f) => set.has(f)) ? 1 : 0;
    return bMatch - aMatch;
  }).slice(0, 6);
}

export function MomentsGrid() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const goals: string[] = ((profile as any)?.onboarding_goals as string[] | null) || [];
  const moments = orderForFocus(goals);

  return (
    <section aria-label="Right now">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="eyebrow" style={{ color: '#4a7c6a' }}>Right now</p>
        <p className="text-xs text-muted-foreground">It's okay to just tap.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {moments.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => navigate(`${m.to}${m.to.includes('?') ? '&' : '?'}from=moment_${m.id}`)}
              className="group relative rounded-[18px] bg-card border-[1.5px] border-card-border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md overflow-hidden"
            >
              <span className="absolute inset-x-0 top-0 h-px bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-base font-normal text-foreground leading-tight">
                {m.label}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
