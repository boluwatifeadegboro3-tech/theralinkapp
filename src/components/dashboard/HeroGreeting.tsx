import { useMemo } from 'react';
import { startOfWeek, addDays, format, isSameDay } from 'date-fns';
import { useFocusAreas } from '@/hooks/useFocusAreas';

interface CheckInLite { created_at: string; mood_int?: number | null }

interface HeroGreetingProps {
  nickname: string | null;
  checkIns: CheckInLite[];
}

// Focus-area-aware subline. Soft acknowledgement, no clinical label.
const FOCUS_SUBLINES: Record<string, string> = {
  grieving_someone: 'Take this slowly today.',
  pregnancy_loss: 'Take this slowly today.',
  parent_ageing_or_dying: 'Take this slowly today.',
  burnt_out: "We don't have to do much today.",
  everything_heavier: 'However today lands, just being here counts.',
  anger_dont_know: "However today lands, you don't have to push.",
  mind_wont_switch_off: "We can let things slow down here.",
  not_feeling_like_myself: "Whatever today is, you're allowed to be here.",
  sleep_stopped_working: 'Go gently — rest counts too.',
  caring_for_someone: "Even five quiet minutes today is enough.",
  new_baby: "Even five quiet minutes today is enough.",
  breakup_or_divorce: 'Take this slowly today.',
  toxic_workplace: "However work feels today, you can put it down here.",
  childhood_still_affects: "You're allowed to take this gently.",
  specific_event_unhealed: "You're allowed to take this gently.",
};

function adaptiveSubline(checkIns: CheckInLite[], focusIds: string[]): string | null {
  // Focus-area subline wins when present
  for (const id of focusIds) {
    if (FOCUS_SUBLINES[id]) return FOCUS_SUBLINES[id];
  }
  if (!checkIns?.length) return "We'll meet you wherever today is.";
  const sorted = [...checkIns].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  const latest = sorted[0];
  const ageHrs = (Date.now() - +new Date(latest.created_at)) / 3_600_000;
  if (ageHrs > 36) return "It's been a few days. No pressure — just glad you're here.";
  // Only colour the greeting from TODAY's mood. Yesterday's number is not
  // a signal about today.
  const isToday = new Date(latest.created_at).toDateString() === new Date().toDateString();
  if (!isToday) return null;
  const m = latest.mood_int;
  if (m == null) return null;
  if (m <= 3) return "Today sounds heavy. Go gently with yourself.";
  if (m <= 5) return "A wobblier day. We'll keep things small.";
  if (m <= 7) return "A steady kind of day.";
  return "A lighter day — worth noticing.";
}

function greetingFor(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HeroGreeting({ nickname, checkIns }: HeroGreetingProps) {
  const { ids: focusIds } = useFocusAreas();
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
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <section
      className="w-full px-5 pt-7 pb-7 md:px-8"
      style={{
        background: 'linear-gradient(135deg, #e8f0ec 0%, #f0ece0 100%)',
      }}
    >
      <div className="max-w-xl mx-auto md:mx-0">
        <p className="eyebrow mb-3">{format(today, 'EEEE · MMMM d')}</p>

        <h1 className="font-display font-light text-3xl md:text-[32px] leading-[1.1] tracking-tight text-foreground">
          <span className="sr-only">Your wellness dashboard — </span>
          {greetingFor()},
          {nickname && (
            <>
              <br />
              <em className="not-italic font-display italic text-primary font-normal">
                {nickname}
              </em>
            </>
          )}
        </h1>

        {(() => {
          const sub = adaptiveSubline(checkIns, focusIds);
          return sub ? (
            <p className="mt-3 text-sm text-foreground/80 font-display italic">{sub}</p>
          ) : null;
        })()}

        <p className="mt-2 text-xs text-muted-foreground font-sans">
          You've checked in <span className="text-foreground font-medium">{weekCount}</span>{' '}
          {weekCount === 1 ? 'time' : 'times'} this week
        </p>

        {/* Streak strip */}
        <div className="mt-5 flex items-center gap-2">
          {days.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-[10px] flex items-center justify-center text-[11px] font-medium transition-colors ${
                  d.checked
                    ? 'bg-primary text-primary-foreground'
                    : d.isToday
                      ? 'bg-card border-[1.5px] border-primary/40 text-primary'
                      : 'bg-card/60 border border-card-border text-muted-foreground'
                }`}
              >
                {d.checked ? '✓' : labels[i]}
              </div>
              <span className={`text-[9px] uppercase tracking-wider ${d.isToday ? 'text-primary font-semibold' : 'text-muted-foreground/70'}`}>
                {labels[i]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
