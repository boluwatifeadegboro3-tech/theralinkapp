import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Anchor, Flame, HeartCrack, Waves, HeartPulse, Brain, MoonStar, CloudRain, Snowflake, UserRound, Zap, LifeBuoy, Activity, Footprints, VolumeX, Scale, BatteryLow, CircleHelp, CloudFog, Construction, SlidersHorizontal, Hand, HandHelping, HeartHandshake, Layers, MessageCircleHeart, MessageSquareX, RotateCcw, ShieldAlert, Signpost, Sofa, Users } from 'lucide-react';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { fireMilestone } from '@/lib/milestones';
import { useAdaptiveOrder } from '@/hooks/useAdaptiveOrder';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2';
import { riseIn } from '@/lib/motion';
import { Skeleton } from '@/components/ui/skeleton';
import { momentImageForPath } from '@/lib/momentImages';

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
  { id: 'overwhelmed', icon: Layers, labelKey: 'tileOverwhelmed', to: '/moments/overwhelmed', focusAffinity: ['everything_heavier', 'burnt_out', 'new_baby', 'caring_for_someone'] },
  { id: 'ground', icon: Anchor, labelKey: 'tileGround', to: '/moments/ground', focusAffinity: ['specific_event_unhealed', 'childhood_still_affects'] },
  { id: 'far-away', icon: CloudFog, labelKey: 'tileFaraway', to: '/moments/faraway', focusAffinity: ['not_feeling_like_myself', 'sexuality_or_gender', 'lost_about_direction'] },
  { id: 'angry', icon: Flame, labelKey: 'tileAngry', to: '/moments/anger', focusAffinity: ['anger_dont_know', 'conflict_with_family', 'toxic_workplace'] },
  { id: 'grieving', icon: HeartCrack, labelKey: 'tileGrieving', to: '/moments/grief', focusAffinity: ['grieving_someone', 'pregnancy_loss', 'parent_ageing_or_dying', 'breakup_or_divorce'] },
  { id: 'anxious', icon: HeartPulse, labelKey: 'tileAnxious', to: '/moments/anxious', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'overthinking', icon: Brain, labelKey: 'tileOverthinking', to: '/moments/overthinking', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'cant-sleep', icon: MoonStar, labelKey: 'tileCantSleep', to: '/moments/cant-sleep', focusAffinity: ['everything_heavier'], nightFirst: true },
  { id: 'low', icon: CloudRain, labelKey: 'tileLow', to: '/moments/low', focusAffinity: ['everything_heavier', 'not_feeling_like_myself'] },
  { id: 'numb', icon: Snowflake, labelKey: 'tileNumb', to: '/moments/numb', focusAffinity: ['not_feeling_like_myself'] },
  { id: 'lonely', icon: UserRound, labelKey: 'tileLonely', to: '/moments/lonely', focusAffinity: ['breakup_or_divorce', 'lost_about_direction'] },
  { id: 'panicky', icon: Zap, labelKey: 'tilePanicky', to: '/moments/panicky', focusAffinity: ['mind_wont_switch_off'] },
  { id: 'racing-heart', icon: Activity, labelKey: 'tileRacingHeart', to: '/moments/racing-heart', focusAffinity: ['struggling_to_cope'] },
  { id: 'restless', icon: Footprints, labelKey: 'tileRestless', to: '/moments/restless', focusAffinity: ['feel_stuck', 'burnt_out'] },
  { id: 'self-doubt', icon: CircleHelp, labelKey: 'tileSelfDoubt', to: '/moments/self-doubt', focusAffinity: ['imposter_syndrome', 'not_good_enough', 'low_confidence', 'comparing_myself', 'too_hard_on_myself'] },
  { id: 'fear-of-failure', icon: ShieldAlert, labelKey: 'tileFearOfFailure', to: '/moments/fear-of-failure', focusAffinity: ['not_good_enough','low_confidence','imposter_syndrome'] },
  { id: 'saying-no', icon: Hand, labelKey: 'tileSayingNo', to: '/moments/saying-no', focusAffinity: ['people_pleasing','conflict_with_family'] },
  { id: 'rest-guilt', icon: Sofa, labelKey: 'tileRestGuilt', to: '/moments/rest-guilt', focusAffinity: ['burnt_out'] },
  { id: 'feeling-stuck', icon: Construction, labelKey: 'tileFeelingStuck', to: '/moments/feeling-stuck', focusAffinity: ['feel_stuck','lost_about_direction'] },
  { id: 'starting-again', icon: RotateCcw, labelKey: 'tileStartingAgain', to: '/moments/starting-again', focusAffinity: ['feel_stuck'] },
  { id: 'not-enough', icon: Scale, labelKey: 'tileNotEnough', to: '/moments/not-enough', focusAffinity: ['too_hard_on_myself','burnt_out'] },
  { id: 'disappointing-people', icon: Users, labelKey: 'tileDisappointingPeople', to: '/moments/disappointing-people', focusAffinity: ['people_pleasing','conflict_with_family'] },
  { id: 'all-or-nothing', icon: Scale, labelKey: 'tileAllOrNothing', to: '/moments/all-or-nothing', focusAffinity: ['too_hard_on_myself','perfectionism'] },
  { id: 'too-hard-on-yourself', icon: HeartHandshake, labelKey: 'tileTooHardOnYourself', to: '/moments/too-hard-on-yourself', focusAffinity: ['too_hard_on_myself','not_good_enough'] },
  { id: 'overthinking-exhaustion', icon: BatteryLow, labelKey: 'tileOverthinkingExhaustion', to: '/moments/overthinking-exhaustion', focusAffinity: ['mind_wont_switch_off','overthinking'] },
  { id: 'control-everything', icon: SlidersHorizontal, labelKey: 'tileControlEverything', to: '/moments/control-everything', focusAffinity: ['feel_overwhelmed','everything_too_much'] },
  { id: 'asking-for-help', icon: HandHelping, labelKey: 'tileAskingForHelp', to: '/moments/asking-for-help', focusAffinity: ['struggling_to_cope','lonely'] },
  { id: 'life-figured-out', icon: Signpost, labelKey: 'tileLifeFiguredOut', to: '/moments/life-figured-out', focusAffinity: ['lost_about_direction','comparing_myself'] },
  { id: 'sensory-overload', icon: VolumeX, labelKey: 'tileSensoryOverload', to: '/moments/sensory-overload', focusAffinity: ['everything_too_much', 'feel_overwhelmed'] },
  { id: 'heartbreak', icon: HeartCrack, labelKey: 'tileHeartbreak', to: '/moments/heartbreak', focusAffinity: ['breakup_or_divorce'] },
  { id: 'message-my-ex', icon: MessageSquareX, labelKey: 'tileMessageMyEx', to: '/moments/message-my-ex', focusAffinity: ['breakup_or_divorce'] },
  { id: 'thinking-about-them', icon: MessageCircleHeart, labelKey: 'tileThinkingAboutThem', to: '/moments/thinking-about-them', focusAffinity: ['breakup_or_divorce'] },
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
  /** Even, compact tiles (photo + name) so every Moment fits open on the dashboard. */
  compact?: boolean;
  /** Phone: one swipeable row of compact tiles (a grid from tablet up). */
  rail?: boolean;
  /** A last tile after the Moments, e.g. "Make your own". */
  trailing?: ReactNode;
}

export function MomentsGrid({ limit, hideHeader = false, exclude, showCrisisTile = false, compact = false, rail = false, trailing }: MomentsGridProps = {}) {
  const { t } = useTranslation('moments');
  const { t: tDashboard } = useTranslation('dashboard');
  const { t: tEmergency } = useTranslation('emergency');
  const { ids, loading } = useFocusAreas();
  const { recordUse, sortByUse } = useAdaptiveOrder('moments');
  const reduceMotion = useReducedMotion();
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
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      aria-label={t('grid.eyebrow')}
    >
      {!hideHeader && (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{t('grid.eyebrow')}</p>
          <p className="text-xs text-muted-foreground">{t('grid.subtitle')}</p>
        </div>
      )}
      <div className={compact && rail ? '-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-4 md:gap-3 md:overflow-visible md:px-0' : compact ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 items-stretch' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 items-stretch'}>
        {showCrisisTile && (
          <button
            type="button"
            onClick={() => setCrisisOpen(true)}
            className="tap group relative col-span-2 flex min-h-[116px] flex-col rounded-[20px] p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lift overflow-hidden touch-manipulation"
            style={{ background: 'var(--negative-bg)', border: '1.5px solid hsl(var(--destructive) / 0.35)' }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: 'hsl(var(--destructive) / 0.14)', color: 'hsl(var(--destructive))' }}>
              <LifeBuoy className="h-4 w-4" />
            </div>
            <p className="mt-auto font-display text-lg font-medium leading-tight" style={{ color: 'hsl(var(--destructive))' }}>
              {tEmergency('spiraling.button')}
            </p>
            <p className="text-xs mt-0.5 text-muted-foreground">{tDashboard('dashboardPage.crisisTileDesc')}</p>
          </button>
        )}
        {loading && Array.from({ length: limit ?? 6 }).map((_, index) => (
          <Skeleton key={`moment-loading-${index}`} className="min-h-[116px] rounded-[18px] bg-muted/40" />
        ))}
        {!loading && compact && visible.map((m) => {
          const Icon = m.icon;
          const img = momentImageForPath(m.to);
          return (
            <Link
              key={m.id}
              to={`${m.to}${m.to.includes('?') ? '&' : '?'}from=moment_${m.id}`}
              onClick={() => { recordUse(m.id); void fireMilestone('first_moment'); }}
              className={`on-photo tap group relative flex aspect-[4/5] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-card-border bg-card text-left shadow-soft transition-shadow hover:shadow-lift touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${rail ? 'w-[150px] shrink-0 snap-start md:w-auto' : ''}`}
            >
              {img ? (
                <img src={img} alt="" width={400} height={500} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-6 w-6" /></span>
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" aria-hidden="true" />
              <span className="relative p-3">
                <span className="block break-words font-display text-[17px] leading-tight text-background">{t(`grid.${m.labelKey}`)}</span>
                {!rail && <span className="mt-1 line-clamp-2 block text-[11.5px] leading-snug text-background/85">{t(`grid.desc.${m.id}`, { defaultValue: '' })}</span>}
              </span>
            </Link>
          );
        })}
        {!loading && !compact && visible.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.id}
              to={`${m.to}${m.to.includes('?') ? '&' : '?'}from=moment_${m.id}`}
              onClick={() => {
                recordUse(m.id);
                void fireMilestone('first_moment');
              }}
              className="tap group relative flex min-w-0 flex-col rounded-lg bg-card border border-card-border p-4 text-left transition-colors hover:border-primary/30 overflow-hidden touch-manipulation"
            >
              <span className="absolute inset-x-0 top-0 z-10 h-px bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              {momentImageForPath(m.to) ? (
                <div className="-mx-4 -mt-4 mb-3 aspect-[3/2] overflow-hidden" aria-hidden="true">
                  <img
                    src={momentImageForPath(m.to)}
                    alt=""
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                  <Icon className="h-4 w-4" />
                </div>
              )}
              <p className="font-sans text-base font-medium text-foreground leading-relaxed break-words">
                {t(`grid.${m.labelKey}`)}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-snug break-words">
                {t(`grid.desc.${m.id}`)}
              </p>
            </Link>
          );
        })}
        {!loading && trailing}
      </div>
      {showCrisisTile && <SpiralSessionModal open={crisisOpen} onOpenChange={setCrisisOpen} />}
    </motion.section>
  );
}

MomentsGrid.total = MOMENTS.length;
