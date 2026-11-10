import { useMemo } from 'react';
import { startOfWeek, addDays, isSameDay } from 'date-fns';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { riseIn } from '@/lib/motion';
import { Skeleton } from '@/components/ui/skeleton';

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
  if (h < 18) return t('heroGreeting.goodAfternoon');
  return t('heroGreeting.goodEvening');
}

export function HeroGreeting({ nickname, checkIns, loading }: HeroGreetingProps) {
  const { t } = useTranslation('dashboard');
  const { ids: focusIds } = useFocusAreas();
  const reduceMotion = useReducedMotion();
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday

  const days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = addDays(weekStart, i);
      const checked = checkIns.some((c) => isSameDay(new Date(c.created_at), date));
      const isToday = isSameDay(date, today);
      const isPast = date < today && !isToday;
      return { date, checked, isToday, isPast };
    });
  }, [weekStart, checkIns, today]);

  const weekCount = days.filter((d) => d.checked).length;
  const labels = t('heroGreeting.dayLabels', { returnObjects: true }) as string[];

  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="w-full px-5 pt-7 pb-7 md:px-8"
      style={{
        background: 'linear-gradient(135deg, #e8f0ec 0%, hsl(var(--cream-deep)) 100%)',
      }}
    >
      <div className="max-w-xl mx-auto md:mx-0">
        <p className="eyebrow mb-3">{format(today, 'EEEE · MMMM d')}</p>

        <h1 className="font-display font-light text-3xl md:text-[32px] leading-[1.1] tracking-tight text-foreground">
          <span className="sr-only">{t('heroGreeting.srDashboard')}</span>
          {greetingFor(t)},
          {nickname && (
            <>
              <br />
              <em className="not-italic font-display italic text-primary font-normal">
                {nickname}
              </em>
            </>
          )}
        </h1>

        {!loading && (() => {
          const sub = adaptiveSubline(checkIns, focusIds, t);
          return sub ? (
            <p className="mt-3 text-sm text-foreground/80 font-display italic">{sub}</p>
          ) : null;
        })()}

        <p className="mt-2 text-xs text-muted-foreground font-sans">
          {loading ? (
            <span className="inline-block h-3 w-40 rounded bg-foreground/10 animate-pulse align-middle" />
          ) : (
            <>
              {t('heroGreeting.checkedInPrefix')} <span className="text-foreground font-medium">{weekCount}</span>{' '}
              {t('heroGreeting.timeUnit', { count: weekCount })} {t('heroGreeting.thisWeek')}
            </>
          )}
        </p>

        {/* Streak strip - a neutral pulse while loading, since an
            all-unchecked strip would otherwise read as definitive (and
            wrong) data rather than a loading state. */}
        <div className="mt-5 flex items-center gap-2">
          {days.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              {loading ? (
                <Skeleton className="w-8 h-8 rounded-[10px] bg-foreground/10" aria-hidden />
              ) : (
                <div
                  className={`w-8 h-8 rounded-[10px] flex items-center justify-center text-[11px] font-medium transition-colors ${
                    d.checked
                      ? 'bg-primary text-primary-foreground'
                      : d.isToday
                        ? 'bg-card border border-primary/40 text-primary'
                        : 'bg-card/60 border border-card-border text-muted-foreground'
                  }`}
                >
                  {d.checked ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /> : labels[i]}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
