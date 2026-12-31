import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { LookBackLinks } from '@/components/growth/LookBackLinks';
import { useProgressMonth } from '@/hooks/useProgressMonth';
import { dateLanguage } from '@/lib/dateFormat';
import { cn } from '@/lib/utils';
import { COMPARED, comparedWithBefore, offerHelp } from '@/lib/progressReport';
import { TopicTiles } from '@/components/toolkit/TopicTiles';
import reportPhoto from '@/assets/home-valley.webp';
import sleepPhoto from '@/assets/topic-sleep.webp';
import checksPhoto from '@/assets/focus-stones.webp';
import sharePhoto from '@/assets/landing-forest.webp';
import { MONTH_LINE, dateOfDay, dayKeyOf, monthLine, didThatDay, moveMonth, whatHelped, type DayFelt, type ProgressDay, type Slept } from '@/lib/progressMonth';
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
  const name = new Date(`${month}-01T12:00:00`).toLocaleDateString(dateLanguage(), month.slice(0, 4) === today.slice(0, 4) ? { month: 'long' } : { month: 'long', year: 'numeric' });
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
      <section className="lg:col-span-2">
        <h2 id="look-closer" className="mb-3 font-display text-[24px] text-foreground">{say('Look closer')}</h2>
        <TopicTiles labelledBy="look-closer" items={[
          { id: 'report', label: say('Your {{month}} report', { month: name }), image: reportPhoto, to: `/progress?tab=report&month=${month}` },
          { id: 'steady', label: say('Your sleep'), image: sleepPhoto, to: '/progress?tab=steady' },
          { id: 'checks', label: say('Check-ups'), image: checksPhoto, to: '/progress?tab=checks' },
          { id: 'more', label: say('Share or print'), image: sharePhoto, to: '/progress?tab=more' },
        ]} />
      </section>
    </div>
  );
}

/** One day: how it felt, what they wrote and what they did. Always their own words, never a rating. */
export function DayPage({ day, onDay }: { day: string; onDay: (key: string) => void }) {
  const say = useSay();
  const { data, isError, refetch } = useProgressMonth(day.slice(0, 7));
  const date = dateOfDay(day).toLocaleDateString(dateLanguage(), { weekday: 'long', day: 'numeric', month: 'long' });
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  if (!data) return <div className="flex justify-center py-24"><BrandLoader /></div>;
  const it = data.days.get(day);
  const title = it?.felt ? say(DAY_NAME[it.felt]) : null;
  const feelings = [...new Set(it?.entries.flatMap((e) => e.feelings) ?? [])];
  const written = it?.entries.filter((e) => e.words) ?? [];
  const did = it ? didThatDay(it) : [];
  // The nearest days that month with something saved, so moving along never lands on an empty one.
  const saved = [...data.days.keys()].sort();
  const earlier = saved.filter((k) => k < day).pop();
  const later = saved.find((k) => k > day);
  const move = 'inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-[16px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground';
  const row = 'px-4 py-4';
  const label = 'font-sans text-[15px] font-semibold text-foreground';
  return (
    <div className="max-w-xl">
      {title && <p className="text-[16px] text-muted-foreground">{date}</p>}
      <h1 className="font-display text-[34px] leading-tight text-foreground">{title ?? date}</h1>
      {feelings.length + written.length + did.length === 0 && !it?.slept ? (
        <p className="mt-4 text-[16px] text-muted-foreground">{it ? say('You checked in and wrote nothing else.') : say('Nothing saved on this day.')}</p>
      ) : (
        <div className="mt-6 divide-y divide-border rounded-[20px] border border-border bg-card">
          {feelings.length > 0 && <section className={row}><h2 className={label}>{say('You felt')}</h2><p className="mt-1 text-[16px] leading-relaxed text-muted-foreground">{feelings.join(', ')}</p></section>}
          {it?.slept && <section className={row}><h2 className={label}>{say('Sleep')}</h2><p className="mt-1 text-[16px] leading-relaxed text-muted-foreground">{say(NIGHT[it.slept])}</p></section>}
          {written.length > 0 && (
            <section className={row}>
              <h2 className={label}>{say('You wrote')}</h2>
              <ul>
                {written.map((e) => (
                  <li key={e.id} className="border-t border-border py-3 first:border-t-0 first:pt-1 last:pb-0">
                    <p className="line-clamp-6 whitespace-pre-line break-words text-[16px] leading-relaxed text-muted-foreground">{e.words}</p>
                    <Link to={`/journal/entry/${e.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-forest hover:underline dark:text-foreground">{say('Open it')}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {did.length > 0 && (
            <section className={row}>
              <h2 className={label}>{say('What you did')}</h2>
              <ul className="mt-1 space-y-1.5">
                {did.map((d) => (
                  <li key={d.name} className="flex flex-wrap items-baseline justify-between gap-x-4 text-[16px] leading-relaxed text-muted-foreground">
                    <span className="min-w-0 break-words">{say(d.name)}</span>
                    {d.helped && <span className="text-[15px] text-forest dark:text-foreground">{say('It helped')}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
      {it && (it.felt === 'hard' || it.entries.some((e) => e.risk)) && <Link to="/get-help" className="mt-4 inline-flex min-h-11 items-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('You can talk to someone now')}</Link>}
      {(earlier || later) && (
        <div className="mt-5 flex justify-between">
          {earlier ? <button type="button" className={move} onClick={() => onDay(earlier)}><ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />{say('Earlier day')}</button> : <span />}
          {later && <button type="button" className={move} onClick={() => onDay(later)}>{say('Later day')}<ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" /></button>}
        </div>
      )}
    </div>
  );
}
