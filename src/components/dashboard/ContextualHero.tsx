import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { ArrowRight } from 'lucide-react';
import { useBestNextStep } from '@/hooks/useBestNextStep';
import { useFocusAreas } from '@/hooks/useFocusAreas';

interface CheckInLite { created_at: string; mood_int?: number | null }

interface ContextualHeroProps {
  nickname: string | null;
  checkIns: CheckInLite[];
}

const FOCUS_SUBLINES: Record<string, string> = {
  grieving_someone: 'Take this slowly today.',
  pregnancy_loss: 'Take this slowly today.',
  parent_ageing_or_dying: 'Take this slowly today.',
  burnt_out: "We don't have to do much today.",
  everything_heavier: 'However today lands, just being here counts.',
  anger_dont_know: "However today lands, you don't have to push.",
  mind_wont_switch_off: 'We can let things slow down here.',
  not_feeling_like_myself: "Whatever today is, you're allowed to be here.",
  sleep_stopped_working: 'Go gently — rest counts too.',
  caring_for_someone: 'Even five quiet minutes today is enough.',
  new_baby: 'Even five quiet minutes today is enough.',
  breakup_or_divorce: 'Take this slowly today.',
  toxic_workplace: 'However work feels today, you can put it down here.',
  childhood_still_affects: "You're allowed to take this gently.",
  specific_event_unhealed: "You're allowed to take this gently.",
};

function greetingFor(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function contextLine(checkIns: CheckInLite[], focusIds: string[]): string | null {
  for (const id of focusIds) {
    if (FOCUS_SUBLINES[id]) return FOCUS_SUBLINES[id];
  }
  if (!checkIns?.length) return "We'll meet you wherever today is.";
  const sorted = [...checkIns].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  const latest = sorted[0];
  const ageHrs = (Date.now() - +new Date(latest.created_at)) / 3_600_000;
  if (ageHrs > 36) return "It's been a few days — no pressure, just glad you're here.";

  const isToday = new Date(latest.created_at).toDateString() === new Date().toDateString();
  const yesterday = sorted.find((c) => {
    const d = new Date(c.created_at);
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return isSameDay(d, y);
  });

  // Compare today vs yesterday when both exist
  if (isToday && latest.mood_int != null && yesterday?.mood_int != null) {
    const delta = latest.mood_int - yesterday.mood_int;
    if (delta <= -2) return 'Today feels heavier than yesterday. Let\u2019s keep it small.';
    if (delta >= 2) return 'Today feels lighter than yesterday — worth noticing.';
  }

  if (isToday && latest.mood_int != null) {
    const m = latest.mood_int;
    if (m <= 3) return 'Today sounds heavy. Go gently with yourself.';
    if (m <= 5) return "A wobblier day — we'll keep things small.";
    if (m <= 7) return 'A steady kind of day.';
    return 'A lighter day — worth noticing.';
  }

  // Reference yesterday for morning context if no today check-in yet
  if (!isToday && yesterday?.mood_int != null) {
    const m = yesterday.mood_int;
    if (m <= 4) return "Yesterday felt heavy — let\u2019s keep today simple.";
    if (m >= 7) return 'Yesterday landed well. Build on it gently.';
  }

  return null;
}

export function ContextualHero({ nickname, checkIns }: ContextualHeroProps) {
  const { ids: focusIds } = useFocusAreas();
  const { step, loading } = useBestNextStep();
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });

  const days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = addDays(weekStart, i);
      const checked = checkIns.some((c) => isSameDay(new Date(c.created_at), date));
      const isToday = isSameDay(date, today);
      return { date, checked, isToday };
    });
  }, [weekStart, checkIns, today]);

  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const sub = contextLine(checkIns, focusIds);

  return (
    <section
      className="w-full px-5 pt-7 pb-7 md:px-8 rounded-[20px]"
      style={{ background: 'linear-gradient(135deg, #e8f0ec 0%, #f0ece0 100%)' }}
    >
      <div className="max-w-xl mx-auto md:mx-0">
        <p className="eyebrow mb-3">{format(today, 'EEEE · MMMM d')}</p>

        <h1 className="font-display font-light text-3xl md:text-[32px] leading-[1.1] tracking-tight text-foreground">
          <span className="sr-only">Your wellness dashboard — </span>
          {greetingFor()}
          {nickname && (
            <>
              ,<br />
              <em className="not-italic font-display italic text-primary font-normal">
                {nickname}
              </em>
            </>
          )}
        </h1>

        {sub && (
          <p className="mt-3 text-sm text-foreground/80 font-display italic">{sub}</p>
        )}

        {/* Single primary CTA — one clear thing to do */}
        {step && !loading && (
          <Link
            to={step.to}
            className="mt-5 group inline-flex items-center justify-between w-full rounded-[14px] bg-primary px-5 py-4 text-primary-foreground shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="flex flex-col items-start text-left min-w-0">
              <span className="text-[10px] uppercase tracking-[0.14em] opacity-80 mb-1">
                {step.eyebrow || 'Start here'}
              </span>
              <span className="font-medium text-[15px] leading-tight">
                {step.cta}
              </span>
            </span>
            <ArrowRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}

        {/* Week strip — quiet secondary progress signal */}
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
