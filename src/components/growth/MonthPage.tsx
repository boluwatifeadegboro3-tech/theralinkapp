import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { LookBackLinks } from '@/components/growth/LookBackLinks';
import { AddToDay } from '@/components/growth/AddToDay';
import { CheckInReminder } from '@/components/checkin/CheckInReminder';
import { useDayStory } from '@/hooks/useDayStory';
import { useProgressMonth } from '@/hooks/useProgressMonth';
import { dateLanguage } from '@/lib/dateFormat';
import { historyKindLabel } from '@/lib/historyEntry';
import { cn } from '@/lib/utils';
import { COMPARED, comparedWithBefore, offerHelp } from '@/lib/progressReport';
import { TopicTiles } from '@/components/toolkit/TopicTiles';
import reportPhoto from '@/assets/home-valley.webp';
import sleepPhoto from '@/assets/topic-sleep.webp';
import checksPhoto from '@/assets/focus-stones.webp';
import sharePhoto from '@/assets/landing-forest.webp';
import { MONTH_LINE, dateOfDay, dayKeyOf, monthLine, monthName, dayInOrder, didThatDay, moveMonth, nameOf, whatHelped, type DayFelt, type MonthEntry, type ProgressDay, type Slept } from '@/lib/progressMonth';
import { useSay } from '@/i18n/plain';

const DAY_NAME: Record<DayFelt, string> = { good: 'A good day', okay: 'An okay day', hard: 'A hard day' };
const NIGHT: Record<Slept, string> = { well: 'You slept well.', okay: 'You slept okay.', poor: 'You slept badly.' };
const FELT: Record<DayFelt, string> = { good: 'Good', okay: 'Okay', hard: 'Hard' };
/** Each kind also differs in outline, so it never depends on seeing colour. */
const LOOK: Record<DayFelt | 'other', string> = {
  good: 'bg-forest text-forest-foreground',
  okay: 'bg-[#a9c4b4] text-[#1c2a22]',
  hard: 'border-2 border-dashed border-[#a4532f] bg-[#efcfbd] text-[#3a1f12]',
  other: 'border border-foreground/35 text-foreground',
};

function Dot({ kind, children }: { kind: DayFelt | 'other'; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-[15px] text-foreground">
      <span aria-hidden="true" className={cn('h-4 w-4 rounded-full', LOOK[kind])} />{children}
    </li>
  );
}

function Calendar({ month, today, days, onOpen }: { month: string; today: string; days: Map<string, ProgressDay>; onOpen: (key: string) => void }) {
  const say = useSay();
  const language = dateLanguage();
  const first = new Date(`${month}-01T12:00:00`);
  const sundayFirst = language === 'en-US';
  const gap = sundayFirst ? first.getDay() : (first.getDay() + 6) % 7;
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  // 1 June 2025 was a Sunday, so these seven days name the columns.
  const names = Array.from({ length: 7 }, (_, i) => new Date(2025, 5, (sundayFirst ? 1 : 2) + i, 12).toLocaleDateString(language, { weekday: 'narrow' }));
  const cell = 'mx-auto grid h-11 w-11 max-w-full place-items-center rounded-full text-[15px]';
  return (
    <>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 text-center text-[14px] text-muted-foreground">{names.map((n, i) => <span key={i} className="py-1">{n}</span>)}</div>
      <ul className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: count }, (_, i) => {
          const key = `${month}-${String(i + 1).padStart(2, '0')}`;
          const day = days.get(key);
          const label = dateOfDay(key).toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'long' });
          return (
            <li key={key} style={i === 0 ? { gridColumnStart: gap + 1 } : undefined}>
              {day ? (
                <button type="button" onClick={() => onOpen(key)} aria-label={`${label}. ${day.felt ? say(DAY_NAME[day.felt]) : say('Something saved')}`}
                  className={cn(cell, LOOK[day.felt ?? 'other'], 'font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2')}>{i + 1}</button>
              ) : (
                <span aria-hidden="true" className={cn(cell, key === today ? 'font-semibold text-foreground underline underline-offset-4' : 'text-muted-foreground')}>{i + 1}</span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Line({ label, more, children }: { label: string; more?: string | null; children: ReactNode }) {
  return (
    <section className="border-t border-border py-4">
      <h2 className="font-sans text-[15px] font-normal text-muted-foreground">{label}</h2>
      <p className="mt-0.5 break-words font-display text-[22px] leading-snug text-foreground">{children}</p>
      {more && <p className="mt-1 text-[15px] text-muted-foreground">{more}</p>}
    </section>
  );
}

/** Progress: a month of days, two plain sentences, and four photos to the rest. */
export function MonthPage({ month, now, onMonth, onDay }: { month: string; now: Date; onMonth: (key: string) => void; onDay: (key: string) => void }) {
  const say = useSay();
  const { data, isError, refetch } = useProgressMonth(month);
  const before = useProgressMonth(moveMonth(month, -1));
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  if (!data) return <div className="flex justify-center py-24"><BrandLoader /></div>;
  if (!data.firstMonth) return <div className="space-y-6"><EmptyProgressState /><LookBackLinks /></div>;

  const days = [...data.days.values()];
  const line = monthLine(days);
  const compared = line !== 'early' && before.data ? comparedWithBefore(days, before.data.days.values()) : null;
  const helped = whatHelped(data.actions);
  const today = dayKeyOf(now);
  const name = monthName(month, now);
  const step = 'grid h-11 w-11 place-items-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30';
  return (
    <div className="grid gap-x-14 gap-y-6 lg:grid-cols-2">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <button type="button" className={step} aria-label={say('Previous month')} disabled={month <= data.firstMonth} onClick={() => onMonth(moveMonth(month, -1))}><ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" /></button>
          <p aria-live="polite" className="text-[16px] font-semibold text-foreground">{name}</p>
          <button type="button" className={step} aria-label={say('Next month')} disabled={month >= today.slice(0, 7)} onClick={() => onMonth(moveMonth(month, 1))}><ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" /></button>
        </div>
        <Calendar month={month} today={today} days={data.days} onOpen={onDay} />
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {(['good', 'okay', 'hard'] as const).map((f) => <Dot key={f} kind={f}>{say(FELT[f])}</Dot>)}
          {[...data.days.values()].some((d) => !d.felt) && <Dot kind="other">{say('Something saved')}</Dot>}
        </ul>
        {days.length > 0 && <p className="mt-3 text-[15px] font-semibold text-foreground">{say('Tap a day to open it.')}</p>}
      </div>
      <div>
        <Line label={say('How you have been')}>{say(MONTH_LINE[line])}{compared && ` ${say(COMPARED[compared])}`}</Line>
        {offerHelp(days) && <Link to="/get-help" className="-mt-1 mb-3 inline-flex min-h-11 items-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('You can talk to someone now')}</Link>}
        {helped && <Line label={say('What helped')} more={helped.times > 1 ? say('Times you said it helped: {{number}}', { number: helped.times }) : null}>{say(helped.name)}</Line>}
      </div>
      <CheckInReminder folded className="lg:col-span-2" />
      <section className="lg:col-span-2">
        <h2 id="look-closer" className="mb-3 font-display text-[24px] text-foreground">{say('Look closer')}</h2>
        <TopicTiles labelledBy="look-closer" items={[
          { id: 'report', label: say('Your {{month}} report', { month: name }), image: reportPhoto, to: `/progress?tab=report&month=${month}` },
          { id: 'steady', label: say('Your sleep'), image: sleepPhoto, to: `/progress?tab=steady&month=${month}` },
          { id: 'checks', label: say('Check-ups'), image: checksPhoto, to: '/assessment' },
          { id: 'more', label: say('Share or print'), image: sharePhoto, to: `/progress?tab=more&month=${month}` },
        ]} />
      </section>
    </div>
  );
}

const CARD = 'min-w-0 rounded-[20px] border border-border bg-card px-5 py-5';
const HEAD = 'font-display text-[21px] leading-snug text-foreground';
const AFTER = ['better', 'same', 'worse'];

/** One thing from the day, with every question and answer in it. */
function DayEntry({ e, feelings }: { e: MonthEntry; feelings: boolean }) {
  const say = useSay();
  const { t } = useTranslation(['dashboard', 'moments']);
  // What set it off is asked at the end of a Moment, apart from its own questions.
  const trigger = e.trigger?.trim();
  const title = e.moment ? say(nameOf(e.moment, 'moment')) : e.title?.trim() || historyKindLabel(t, e.kind ?? 'check_in');
  return (
    <article className={CARD}>
      <h2 className={HEAD}>{title}</h2>
      {feelings && e.feelings.length > 0 && <p className="mt-1 text-[15px] text-muted-foreground">{say('You felt')}: {e.feelings.join(', ')}</p>}
      {e.turns?.length ? (
        <dl className="mt-3 space-y-4">
          {e.turns.map((turn, i) => (
            <div key={i}>
              <dt className="text-[15px] leading-snug text-muted-foreground">{turn.question}</dt>
              <dd className="mt-1 whitespace-pre-line break-words font-display text-[18px] leading-relaxed text-foreground">{turn.answer}</dd>
            </div>
          ))}
        </dl>
      ) : e.words && <p className="mt-3 whitespace-pre-line break-words font-display text-[18px] leading-relaxed text-foreground">{e.words}</p>}
      {trigger && (e.turns?.length ? !e.turns.some((x) => x.answer.trim() === trigger) : trigger !== e.words) && <p className="mt-3 whitespace-pre-line break-words font-display text-[18px] leading-relaxed text-foreground">{trigger}</p>}
      {e.after && AFTER.includes(e.after) && <p className="mt-4 text-[15px] font-semibold text-forest dark:text-foreground">{say('Afterwards you said: {{answer}}', { answer: t(`moments:reflection.${e.after}`) })}</p>}
      <Link to={`/journal/entry/${e.id}`} aria-label={`${say('Open it')}: ${title}`} className="mt-2 inline-flex min-h-11 items-center text-[15px] font-semibold text-forest hover:underline dark:text-foreground">{say('Open it')}</Link>
    </article>
  );
}

/** One day as it happened: in short, then everything they wrote and did, in order. Always their own words, never a rating. */
export function DayPage({ day, onDay }: { day: string; onDay: (key: string) => void }) {
  const say = useSay();
  const { data, isError, refetch } = useProgressMonth(day.slice(0, 7));
  const { data: told } = useDayStory(day, data?.days.get(day));
  const language = dateLanguage();
  const date = dateOfDay(day).toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'long' });
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  if (!data) return <div className="flex justify-center py-24"><BrandLoader /></div>;
  const it = data.days.get(day);
  const title = it?.felt ? say(DAY_NAME[it.felt]) : null;
  const feelings = [...new Set(it?.entries.flatMap((e) => e.feelings) ?? [])];
  const order = it ? dayInOrder(it) : [];
  const did = it ? didThatDay(it) : [];
  const helped = did.filter((d) => d.helped);
  const others = did.filter((d) => !d.helped);
  /** Where each thing that helped opens again, when it still has a place to go. */
  const againAt = (name: string) => whatHelped((it?.actions ?? []).filter((a) => nameOf(a.title, a.source) === name))?.route ?? null;
  const beforeKey = told?.before ? dayKeyOf(new Date(told.before.at)) : null;
  const beforeDate = beforeKey ? dateOfDay(beforeKey).toLocaleDateString(language, { day: 'numeric', month: 'long' }) : '';
  const list = (items: { name: string }[]) => items.map((d) => say(d.name)).join(', ');
  const short = [
    feelings.length > 0 && `${say('You felt')}: ${feelings.join(', ')}.`,
    it?.slept && say(NIGHT[it.slept]),
    others.length > 0 && `${say('What you did')}: ${list(others)}.`,
  ].filter((x): x is string => !!x);
  // An entry with nothing in it but feelings is already said in short.
  const shown = order.filter((x) => x.action || x.entry.words || x.entry.turns?.length || x.entry.after);
  const severalFelt = (it?.entries.filter((e) => e.feelings.length > 0).length ?? 0) > 1;
  // The nearest days that month with something saved, so moving along never lands on an empty one.
  const saved = [...data.days.keys()].sort();
  const earlier = saved.filter((k) => k < day).pop();
  const later = saved.find((k) => k > day);
  const dayName = (key: string) => {
    const felt = data.days.get(key)?.felt;
    return `${dateOfDay(key).toLocaleDateString(language, { weekday: 'short', day: 'numeric' })}: ${felt ? say(FELT[felt]) : say('Something saved')}`;
  };
  const move = 'inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-[16px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground';
  return (
    <div className="mx-auto max-w-3xl">
      <header className="on-photo relative isolate flex min-h-[190px] flex-col justify-end overflow-hidden rounded-[26px] bg-foreground px-6 pb-6 text-background sm:min-h-[230px] sm:px-8">
        <img src={reportPhoto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/85 via-foreground/45 to-foreground/10" />
        {title && <p className="text-[16px]">{date}</p>}
        <h1 className="font-display text-[36px] leading-tight text-background sm:text-[42px]">{title ?? date}</h1>
      </header>
      {short.length > 0 || told ? (
        <section aria-labelledby="day-short" className="on-photo mt-5 rounded-[22px] bg-[#1f4636] px-6 py-5 text-white">
          <h2 id="day-short" className="font-sans text-[15px] font-semibold text-white/90">{say('The day in short')}</h2>
          {told ? (
            <div className="mt-2.5 space-y-3">{told.story.split(/\n+/).filter(Boolean).map((line, i) => <p key={i} className="break-words font-display text-[20px] leading-[1.6] text-white">{line}</p>)}</div>
          ) : (
            <div className="mt-2 space-y-1.5">{short.map((line) => <p key={line} className="break-words font-display text-[20px] leading-snug text-white">{line}</p>)}</div>
          )}
        </section>
      ) : shown.length === 0 && (
        <p className="mt-5 text-[16px] text-muted-foreground">{it ? say('You checked in and wrote nothing else.') : say('Nothing saved on this day.')}</p>
      )}
      {shown.length > 0 && (
        <ol className="mt-5 space-y-5">
          {shown.map((x) => (
            <li key={`${x.entry ? 'e' : 'a'}${(x.entry ?? x.action).id}`} className="sm:grid sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-4">
              <p className="mb-1.5 px-1 text-[15px] text-muted-foreground sm:mb-0 sm:px-0 sm:pt-6 sm:text-end">{new Date(x.at).toLocaleTimeString(language, { hour: 'numeric', minute: '2-digit' })}</p>
              {x.entry ? <DayEntry e={x.entry} feelings={severalFelt} /> : (
                <article className="min-w-0 rounded-[20px] bg-sage-pale px-5 py-5">
                  <h2 className={HEAD}>{say(x.action.name)}</h2>
                  {x.action.said?.trim() && <p className="mt-2 whitespace-pre-line break-words font-display text-[18px] leading-relaxed text-foreground">{x.action.said.trim()}</p>}
                  {x.action.helped !== null && <p className="mt-2 text-[15px] font-semibold text-forest dark:text-foreground">{x.action.helped ? say('It helped') : say('It did not help')}</p>}
                </article>
              )}
            </li>
          ))}
        </ol>
      )}
      {told?.before && beforeKey && (
        <section aria-labelledby="day-before" className="mt-5 rounded-[22px] bg-[#f1dccd] px-5 py-5 text-[#2b1a11] sm:px-6">
          <h2 id="day-before" className="font-sans text-[15px] font-semibold text-[#7a3a1e]">{say('This came up before')}</h2>
          <p className="mt-2 break-words text-[17px] leading-relaxed text-[#2b1a11]">{told.before.line}</p>
          <p className="mt-2 break-words font-display text-[18px] italic leading-relaxed text-[#4a342a]">“{told.before.quote}”</p>
          <button type="button" onClick={() => onDay(beforeKey)} className="mt-2 inline-flex min-h-11 items-center text-[16px] font-semibold text-[#7a3a1e] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('Open {{date}}', { date: beforeDate })}</button>
        </section>
      )}
      {helped.length > 0 && (
        <section aria-labelledby="day-helped" className="mt-5 rounded-[22px] bg-sage-pale px-5 py-5 sm:px-6">
          <h2 id="day-helped" className="font-sans text-[15px] font-semibold text-forest">{say('What helped')}</h2>
          <ul className="mt-1 divide-y divide-foreground/10">
            {helped.map((d) => {
              const to = againAt(d.name);
              return (
                <li key={d.name} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 font-display text-[19px] leading-snug text-foreground">{say(d.name)}</span>
                  {to && <Link to={to} aria-label={`${say('Do it again')}: ${say(d.name)}`} className="inline-flex min-h-11 items-center rounded-full border border-forest px-5 text-[15px] font-semibold text-forest hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('Do it again')}</Link>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {it && <AddToDay key={day} day={day} date={date} />}
      {it && (it.felt === 'hard' || it.entries.some((e) => e.risk)) && <Link to="/get-help" className="mt-4 inline-flex min-h-11 items-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('You can talk to someone now')}</Link>}
      {(earlier || later) && (
        <div className="mt-6 flex justify-between gap-4">
          {earlier ? <button type="button" className={move} onClick={() => onDay(earlier)}><ChevronLeft className="h-5 w-5 shrink-0 rtl:rotate-180" aria-hidden="true" /><span className="sr-only">{say('Earlier day')}, </span>{dayName(earlier)}</button> : <span />}
          {later && <button type="button" className={move} onClick={() => onDay(later)}><span className="sr-only">{say('Later day')}, </span>{dayName(later)}<ChevronRight className="h-5 w-5 shrink-0 rtl:rotate-180" aria-hidden="true" /></button>}
        </div>
      )}
    </div>
  );
}
