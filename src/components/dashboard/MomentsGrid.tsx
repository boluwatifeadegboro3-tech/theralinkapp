import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wind, Anchor, Cloud, Flame, HeartCrack, Waves, HeartPulse, Brain, MoonStar, CloudRain, Snowflake, UserRound, Zap, LifeBuoy } from 'lucide-react';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { fireMilestone } from '@/lib/milestones';
import { useAdaptiveOrder } from '@/hooks/useAdaptiveOrder';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2';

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
  /** Key into moments:grid.<labelKey> */
  labelKey: string;
  to: string;
  /** Focus-area ids that should pin this moment to the top. */
  focusAffinity?: string[];
  /** Floats to the top of the grid late at night. */
  nightFirst?: boolean;
}

const MOMENTS: Moment[] = [
  { id: 'spiralling', icon: Waves, labelKey: 'tileSpiralling', to: '/moments/spiralling', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'overwhelmed', icon: Cloud, labelKey: 'tileOverwhelmed', to: '/moments/overwhelmed', focusAffinity: ['everything_heavier', 'burnt_out', 'new_baby', 'caring_for_someone'] },
  { id: 'ground', icon: Anchor, labelKey: 'tileGround', to: '/moments/ground', focusAffinity: ['specific_event_unhealed', 'childhood_still_affects'] },
  { id: 'far-away', icon: Wind, labelKey: 'tileFaraway', to: '/moments/faraway', focusAffinity: ['not_feeling_like_myself', 'sexuality_or_gender', 'lost_about_direction'] },
  { id: 'angry', icon: Flame, labelKey: 'tileAngry', to: '/moments/anger', focusAffinity: ['anger_dont_know', 'conflict_with_family', 'toxic_workplace'] },
  { id: 'grieving', icon: HeartCrack, labelKey: 'tileGrieving', to: '/moments/grief', focusAffinity: ['grieving_someone', 'pregnancy_loss', 'parent_ageing_or_dying', 'breakup_or_divorce'] },
  { id: 'anxious', icon: HeartPulse, labelKey: 'tileAnxious', to: '/moments/anxious', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'overthinking', icon: Brain, labelKey: 'tileOverthinking', to: '/moments/overthinking', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'cant-sleep', icon: MoonStar, labelKey: 'tileCantSleep', to: '/moments/cant-sleep', focusAffinity: ['everything_heavier'], nightFirst: true },
  { id: 'low', icon: CloudRain, labelKey: 'tileLow', to: '/moments/low', focusAffinity: ['everything_heavier', 'not_feeling_like_myself'] },
  { id: 'numb', icon: Snowflake, labelKey: 'tileNumb', to: '/moments/numb', focusAffinity: ['not_feeling_like_myself'] },
  { id: 'lonely', icon: UserRound, labelKey: 'tileLonely', to: '/moments/lonely', focusAffinity: ['breakup_or_divorce', 'lost_about_direction'] },
  { id: 'panicky', icon: Zap, labelKey: 'tilePanicky', to: '/moments/panicky', focusAffinity: ['mind_wont_switch_off'] },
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
  /** Puts a larger, red-tinted "I'm spiraling" tile first in the grid,
   * opening the guided crisis flow directly instead of navigating. This is
   * what used to be a separate button floating above this section — folding
   * it in here means there's one "what's going on right now" picker instead
   * of two competing entry points for the same kind of moment. */
  showCrisisTile?: boolean;
  /** Renders as a single horizontally-scrolling row of chips instead of a
   * grid of description tiles — same destinations, same crisis tile first,
   * far less vertical space. Used on the Dashboard, where the moment's own
   * page already explains itself once tapped. */
  compact?: boolean;
}

export function MomentsGrid({ limit, hideHeader = false, exclude, showCrisisTile = false, compact = false }: MomentsGridProps = {}) {
  const { t } = useTranslation('moments');
  const { t: tDashboard } = useTranslation('dashboard');
  const { t: tEmergency } = useTranslation('emergency');
  const { ids, loading } = useFocusAreas();
  const { recordUse, sortByUse } = useAdaptiveOrder('moments');
  const [crisisOpen, setCrisisOpen] = useState(false);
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
    <section aria-label={t('grid.eyebrow')}>
      {!hideHeader && (
        <div className="mb-3 flex items-baseline justify-between">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{t('grid.eyebrow')}</p>
          <p className="text-xs text-muted-foreground">{t('grid.subtitle')}</p>
        </div>
      )}
      {compact ? (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: 'none' }}>
          {showCrisisTile && (
            <button
              type="button"
              onClick={() => setCrisisOpen(true)}
              className="tap shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors touch-manipulation"
              style={{ background: 'hsl(var(--destructive))', color: 'hsl(var(--destructive-foreground))' }}
            >
              {tEmergency('spiraling.button')}
            </button>
          )}
          {loading && Array.from({ length: 6 }).map((_, index) => (
            <div key={`moment-loading-${index}`} className="h-10 w-24 shrink-0 rounded-full bg-muted/40 animate-pulse" />
          ))}
          {!loading && visible.map((m) => (
            <Link
              key={m.id}
              to={`${m.to}${m.to.includes('?') ? '&' : '?'}from=moment_${m.id}`}
              onClick={() => {
                recordUse(m.id);
                void fireMilestone('first_moment');
              }}
              className="tap shrink-0 whitespace-nowrap rounded-full border-[1.5px] border-card-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 touch-manipulation"
            >
              {t(`grid.${m.labelKey}`)}
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 items-stretch">
          {showCrisisTile && (
            <button
              type="button"
              onClick={() => setCrisisOpen(true)}
              className="tap group relative col-span-2 flex min-h-[116px] flex-col rounded-[18px] p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md overflow-hidden touch-manipulation"
              style={{ background: 'var(--negative-bg)', border: '1.5px solid hsl(var(--destructive) / 0.35)' }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: 'hsl(var(--destructive) / 0.14)', color: 'hsl(var(--destructive))' }}>
                <LifeBuoy className="h-4 w-4" />
              </div>
              <p className="mt-auto font-display text-base font-semibold leading-tight" style={{ color: 'hsl(var(--destructive))' }}>
                {tEmergency('spiraling.button')}
              </p>
              <p className="text-xs mt-0.5 text-muted-foreground">{tDashboard('dashboardPage.crisisTileDesc')}</p>
            </button>
          )}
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
                <p className="mt-auto font-display text-base font-normal text-foreground leading-tight break-words">
                  {t(`grid.${m.labelKey}`)}
                </p>
                <p className="text-xs text-muted-foreground mt-1 leading-snug break-words">
                  {t(`grid.desc.${m.id}`)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
      {showCrisisTile && <SpiralSessionModal open={crisisOpen} onOpenChange={setCrisisOpen} />}
    </section>
  );
}

MomentsGrid.total = MOMENTS.length;
