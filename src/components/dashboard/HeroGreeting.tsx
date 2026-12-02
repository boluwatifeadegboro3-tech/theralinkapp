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

/**
 * One warm line under the greeting that reflects the person's actual day,
 * most specific first, and never guesses at feelings they haven't shared:
 * 1. today's check-in mood;
 * 2. a hard day yesterday;
 * 3. a few days away;
 * 4. what they told us they're carrying (focus area);
 * 5. otherwise, the time of day.
 */
export function adaptiveSubline(checkIns: CheckInLite[], focusIds: string[], t: TFunction, now = new Date()): string | null {
  const sorted = [...(checkIns ?? [])].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  const latest = sorted[0];
  const dayKey = (d: Date) => d.toDateString();
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);

  const today = sorted.find((c) => dayKey(new Date(c.created_at)) === dayKey(now) && c.mood_int != null);
  if (today) {
    const m = today.mood_int as number;
    if (m <= 3) return t('heroGreeting.moodLow', "Today sounds heavy. Go gently with yourself.");
    if (m <= 5) return t('heroGreeting.moodMidLow', "A wobblier day. We'll keep things small.");
    if (m <= 7) return t('heroGreeting.moodMid', "A steady kind of day. Thanks for checking in.");
    return t('heroGreeting.moodHigh', "A lighter day. That's worth noticing.");
  }
  const yest = sorted.find((c) => dayKey(new Date(c.created_at)) === dayKey(yesterday) && c.mood_int != null);
  if (yest && (yest.mood_int as number) <= 4) {
    return t('heroGreeting.afterHardDay', "Yesterday was a hard one. However today is, go gently.");
  }
  if (latest && (+now - +new Date(latest.created_at)) / 3_600_000 > 36) {
    return t('heroGreeting.fewDaysSince', "It's been a few days. No pressure. Just glad you're here.");
  }
  for (const id of focusIds) {
    if (FOCUS_SUBLINE_IDS.includes(id)) return t(`heroGreeting.focusSublines.${id}`);
  }
  if (!latest) return t('heroGreeting.noCheckInsYet', "We'll meet you wherever today is.");
  const h = now.getHours();
  if (h >= 22 || h < 5) return t('heroGreeting.lateNight', "Still up? Be gentle with yourself tonight.");
  if (h < 12) return t('heroGreeting.morning', "Start wherever you are this morning.");
  if (h < 17) return t('heroGreeting.afternoon', "A quiet minute here counts.");
  return t('heroGreeting.evening', "However today went, you can set it down here.");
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
      <div className="flex flex-col gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{format(today, 'EEEE, d MMMM')}</p>

          <h1 className="mt-2 break-words font-display text-3xl leading-tight tracking-normal text-foreground">
            <span className="sr-only">{t('heroGreeting.srDashboard')}</span>
            {greetingFor(t)}{nickname ? <>, <span className="text-forest">{nickname}</span></> : null}
          </h1>

          {sub && <p className="mt-2 max-w-md text-[15px] md:text-[17px] leading-relaxed text-muted-foreground">{sub}</p>}
        </div>
      </div>

    </motion.section>
  );
}
