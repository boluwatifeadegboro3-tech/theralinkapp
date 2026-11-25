import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { format } from '@/lib/dateFormat';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { riseIn } from '@/lib/motion';

interface CheckInLite { created_at: string; mood_int?: number | null }

interface HeroGreetingProps {
  nickname: string | null;
  checkIns: CheckInLite[];
  /** True while the dashboard's check-in data is still loading. Prevents
      showing "no check-ins yet" and an all-unchecked streak strip for a
      beat before the real data arrives and replaces it. */
  loading?: boolean;
}

// Focus-area ids that have a soft, acknowledgement-only subline (no clinical
// label). The translated copy lives under dashboard:heroGreeting.focusSublines.
const FOCUS_SUBLINE_IDS = [
  'grieving_someone',
  'pregnancy_loss',
  'parent_ageing_or_dying',
  'burnt_out',
  'everything_heavier',
  'anger_dont_know',
  'mind_wont_switch_off',
  'not_feeling_like_myself',
  'sleep_stopped_working',
  'caring_for_someone',
  'new_baby',
  'breakup_or_divorce',
  'toxic_workplace',
  'childhood_still_affects',
  'specific_event_unhealed',
];

function adaptiveSubline(checkIns: CheckInLite[], focusIds: string[], t: TFunction): string | null {
  // Focus-area subline wins when present
  for (const id of focusIds) {
    if (FOCUS_SUBLINE_IDS.includes(id)) return t(`heroGreeting.focusSublines.${id}`);
  }
  if (!checkIns?.length) return t('heroGreeting.noCheckInsYet');
  const sorted = [...checkIns].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  const latest = sorted[0];
  const ageHrs = (Date.now() - +new Date(latest.created_at)) / 3_600_000;
  if (ageHrs > 36) return t('heroGreeting.fewDaysSince');
  // Only colour the greeting from TODAY's mood. Yesterday's number is not
  // a signal about today.
  const isToday = new Date(latest.created_at).toDateString() === new Date().toDateString();
  if (!isToday) return null;
  const m = latest.mood_int;
  if (m == null) return null;
  if (m <= 3) return t('heroGreeting.moodLow');
  if (m <= 5) return t('heroGreeting.moodMidLow');
  if (m <= 7) return t('heroGreeting.moodMid');
  return t('heroGreeting.moodHigh');
}

function greetingFor(t: TFunction): string {
  const h = new Date().getHours();
  if (h < 12) return t('heroGreeting.goodMorning');
  if (h < 17) return t('heroGreeting.goodAfternoon');
  return t('heroGreeting.goodEvening');
}

export function HeroGreeting({ nickname, checkIns, loading }: HeroGreetingProps) {
  const { t } = useTranslation('dashboard');
  const { ids: focusIds } = useFocusAreas();
  const reduceMotion = useReducedMotion();
  const today = new Date();
  const sub = loading ? null : adaptiveSubline(checkIns, focusIds, t);

  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="w-full px-1 pt-3 pb-1 md:pt-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{format(today, 'EEEE, d MMMM')}</p>

          <h1 className="mt-2 font-display text-[28px] sm:text-[34px] lg:text-[48px] leading-[1.08] tracking-tight text-foreground">
            <span className="sr-only">{t('heroGreeting.srDashboard')}</span>
            {greetingFor(t)}{nickname ? <>, <span className="text-forest">{nickname}</span></> : null}
          </h1>

          {sub && <p className="mt-2 max-w-md text-[15px] md:text-[17px] leading-relaxed text-muted-foreground">{sub}</p>}
        </div>
        <p className="hidden lg:block max-w-[220px] pb-2 font-display italic text-[17px] leading-snug text-muted-foreground">
          {t('dashboardPage.bannerLine', { defaultValue: 'A healthier mind is a kinder tomorrow.' })}
        </p>
      </div>

    </motion.section>
  );
}
