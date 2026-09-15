import { Link } from 'react-router-dom';
import { Wind, Anchor, Cloud, Flame, HeartCrack, Waves, HeartPulse, Brain, MoonStar, CloudRain, Snowflake, UserRound, Zap } from 'lucide-react';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { fireMilestone } from '@/lib/milestones';
import { useAdaptiveOrder } from '@/hooks/useAdaptiveOrder';

/**
 * MomentsGrid — the new spine of the between sessions experience.
 *
 * Distinct acute states, each with its own dedicated screen, palette and
 * tools (see src/pages/moments/). One tap, immediate tool. Zero friction.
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
  /** Floats to the top of the grid late at night. */
  nightFirst?: boolean;
}

const MOMENTS: Moment[] = [
  { id: 'spiralling', icon: Waves, label: "I'm spiralling", to: '/moments/spiralling', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'overwhelmed', icon: Cloud, label: "I'm overwhelmed", to: '/moments/overwhelmed', focusAffinity: ['everything_heavier', 'burnt_out', 'new_baby', 'caring_for_someone'] },
  { id: 'ground', icon: Anchor, label: 'I need to ground myself', to: '/moments/ground', focusAffinity: ['specific_event_unhealed', 'childhood_still_affects'] },
  { id: 'far-away', icon: Wind, label: 'I feel far away', to: '/moments/faraway', focusAffinity: ['not_feeling_like_myself', 'sexuality_or_gender', 'lost_about_direction'] },
  { id: 'angry', icon: Flame, label: "I'm angry", to: '/moments/anger', focusAffinity: ['anger_dont_know', 'conflict_with_family', 'toxic_workplace'] },
  { id: 'grieving', icon: HeartCrack, label: "I'm grieving", to: '/moments/grief', focusAffinity: ['grieving_someone', 'pregnancy_loss', 'parent_ageing_or_dying', 'breakup_or_divorce'] },
  { id: 'anxious', icon: HeartPulse, label: "I'm feeling anxious", to: '/moments/anxious', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'overthinking', icon: Brain, label: "I'm overthinking", to: '/moments/overthinking', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'cant-sleep', icon: MoonStar, label: "I can't sleep", to: '/moments/cant-sleep', focusAffinity: ['everything_heavier'], nightFirst: true },
  { id: 'low', icon: CloudRain, label: "I'm feeling low", to: '/moments/low', focusAffinity: ['everything_heavier', 'not_feeling_like_myself'] },
  { id: 'numb', icon: Snowflake, label: 'I feel numb', to: '/moments/numb', focusAffinity: ['not_feeling_like_myself'] },
  { id: 'lonely', icon: UserRound, label: "I'm lonely", to: '/moments/lonely', focusAffinity: ['breakup_or_divorce', 'lost_about_direction'] },
  { id: 'panicky', icon: Zap, label: 'My body feels panicky', to: '/moments/panicky', focusAffinity: ['mind_wont_switch_off'] },
];

function orderForFocus(ids: string[]): Moment[] {
  const set = new Set(ids);
  // Stable sort: moments with affinity to a selected focus float up.
  return [...MOMENTS].sort((a, b) => {
    const aMatch = a.focusAffinity?.some((f) => set.has(f)) ? 1 : 0;
    const bMatch = b.focusAffinity?.some((f) => set.has(f)) ? 1 : 0;
    return bMatch - aMatch;
  });
}

interface MomentsGridProps {
  limit?: number;
  hideHeader?: boolean;
  exclude?: string[];
}

export function MomentsGrid({ limit, hideHeader = false, exclude }: MomentsGridProps = {}) {
  const { ids, loading } = useFocusAreas();
  const { recordUse, sortByUse } = useAdaptiveOrder('moments');
  const excludeSet = new Set(exclude || []);
  // Focus areas set the baseline order; real usage then pulls the moments this
  // person actually reaches for to the front.
  const ordered = sortByUse(
    orderForFocus(ids).filter((m) => !excludeSet.has(m.id)),
    (m) => m.id,
  );
  // Late at night, sleep comes first — it's the state most people are in at 2am.
  const hour = new Date().getHours();
  const isNight = hour >= 22 || hour < 5;
  const moments = isNight
    ? [...ordered].sort((a, b) => (b.nightFirst ? 1 : 0) - (a.nightFirst ? 1 : 0))
    : ordered;
  const visible = typeof limit === 'number' ? moments.slice(0, limit) : moments;


  return (
    <section aria-label="Right now">
      {!hideHeader && (
        <div className="mb-3 flex items-baseline justify-between">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Right now</p>
          <p className="text-xs text-muted-foreground">It's okay to just tap.</p>
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-stretch">
        {loading && Array.from({ length: limit ?? 6 }).map((_, index) => (
          <div key={`moment-loading-${index}`} className="min-h-[116px] rounded-[18px] bg-muted/40 animate-pulse" />
        ))}
        {!loading && visible.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.id}
              to={`${m.to}${m.to.includes('?') ? '&' : '?'}from=moment_${m.id}`}
              onClick={() => {
                recordUse(m.id);
                void fireMilestone('first_moment');
              }}
              className="tap group relative flex min-h-[116px] flex-col rounded-[18px] bg-card border-[1.5px] border-card-border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md overflow-hidden touch-manipulation"
            >
              <span className="absolute inset-x-0 top-0 h-px bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-auto min-h-[40px] font-display text-base font-normal text-foreground leading-tight break-words">
                {m.label}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

MomentsGrid.total = MOMENTS.length;
