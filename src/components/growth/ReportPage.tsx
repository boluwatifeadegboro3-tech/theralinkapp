import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { useProgressMonth } from '@/hooks/useProgressMonth';
import { useRealLifeInsights } from '@/hooks/useRealLifeInsights';
import { useAuth } from '@/lib/auth';
import { dateLanguage } from '@/lib/dateFormat';
import { appLanguageOf } from '@/lib/languages';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { MONTH_LINE, dateOfDay, dayKeyOf, monthLine, moveMonth, whatHelped } from '@/lib/progressMonth';
import {
  COMPARED, SLEPT, cameBack, comparedWithBefore, daysWritten, feelingChange, hardAfterPoorNights, hardDayQuote, hardFeelings, lifeLine, offerHelp, sleepChange, thingsDone,
} from '@/lib/progressReport';
import { useSay } from '@/i18n/plain';
import photo from '@/assets/home-valley.webp';

const link = 'inline-flex min-h-11 items-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground';

/** A heading, its main sentence and smaller ones. Nothing to say means nothing shown. */
function Part({ title, lines, children }: { title: string; lines: (string | null | false)[]; children?: ReactNode }) {
  const [main, ...rest] = lines.filter((l): l is string => !!l);
  if (!main) return null;
  return (
    <section className="mt-9">
      <h2 className="font-sans text-[15px] font-normal text-muted-foreground">{title}</h2>
      <p className="mt-1 break-words font-display text-[23px] leading-snug text-foreground">{main}</p>
      {rest.map((l) => <p key={l} className="mt-2 break-words text-[16px] leading-relaxed text-foreground/85">{l}</p>)}
      {children}
    </section>
  );
}

/** One month as a short report in plain sentences. The rules behind each sentence are in lib/progressReport. */
export function ReportPage({ month, now, onBack }: { month: string; now: Date; onBack: () => void }) {
  const say = useSay();
  const { i18n } = useTranslation();
  const { profile } = useAuth();
  const current = useProgressMonth(month);
  const before = useProgressMonth(moveMonth(month, -1));
  const life = useRealLifeInsights();
  const name = new Date(`${month}-01T12:00:00`).toLocaleDateString(dateLanguage(), month.slice(0, 4) === String(now.getFullYear()) ? { month: 'long' } : { month: 'long', year: 'numeric' });

  let body: ReactNode;
  if ((current.isError && !current.data) || (before.isError && !before.data)) {
    body = <div className="mt-6"><LoadFailed onRetry={() => { void current.refetch(); void before.refetch(); }} /></div>;
  } else if (!current.data || !before.data) {
    body = <div className="flex justify-center py-24"><BrandLoader /></div>;
  } else {
    const days = [...current.data.days.values()];
    const earlier = [...before.data.days.values()];
    const line = monthLine(days);
    const compared = line === 'early' ? null : comparedWithBefore(days, earlier);
    const helped = whatHelped(current.data.actions);
    const feelings = hardFeelings(days);
    const quote = hardDayQuote(days);
    const slept = sleepChange(days, earlier);
    const moved = feelingChange(days, earlier);
    const [done, written] = [thingsDone(days), daysWritten(days)];
    // The AI reader writes in English only, and answers only people who allowed it.
    const real = appLanguageOf(i18n.language).startsWith('en') ? life.data : null;
    const unsafe = (text: string) => scanForCrisisLanguage(text).flagged;
    const hardKeys = new Set(days.filter((d) => d.felt === 'hard').map((d) => d.key));
    const today = dayKeyOf(now);
    const recent = month >= moveMonth(today.slice(0, 7), -1);
    body = (
      <>
        <Part title={say('In short')} lines={[say(MONTH_LINE[line]), compared && say(COMPARED[compared])]}>
          {offerHelp(days) && <Link to="/get-help" className={link}>{say('You can talk to someone now')}</Link>}
        </Part>
        <Part title={say('What was hard')} lines={[
          hardAfterPoorNights(days) && say('Your hard days often followed a poor night.'),
          lifeLine(real?.patterns, (d) => hardKeys.has(d), unsafe),
          feelings.length > 0 && say('You most often felt: {{feelings}}', { feelings: feelings.join(', ') }),
        ]}>
          {quote && (
            <blockquote className="mt-4 border-s-[3px] border-[#a9c4b4] ps-4">
              <p className="break-words font-display text-[18px] italic leading-relaxed text-foreground">“{quote.words}”</p>
              <footer className="mt-1 text-[14px] text-muted-foreground">{say('You wrote')} · {dateOfDay(quote.day).toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'long' })}</footer>
            </blockquote>
          )}
        </Part>
        <Part title={say('What helped')} lines={[helped && say(helped.name), !!helped && helped.times > 1 && say('Times you said it helped: {{number}}', { number: helped.times })]} />
        <Part title={say('What you did for yourself')} lines={[
          cameBack(days, today) && say('You came back after your hard days.'),
          done > 0 && say('Things you finished: {{number}}', { number: done }),
          written > 0 && say('Days you wrote something: {{number}}', { number: written }),
        ]} />
        <Part title={say('What changed')} lines={[
          slept && say(SLEPT[slept]),
          moved.more && say('You felt this more often: {{feeling}}', { feeling: moved.more }),
          moved.less && say('You felt this less often: {{feeling}}', { feeling: moved.less }),
          lifeLine(real?.changing, (d) => d.startsWith(month), unsafe),
        ]} />
        {recent && (
          <section className="mt-10 rounded-[22px] bg-forest p-6 text-forest-foreground">
            <h2 className="font-sans text-[15px] font-normal opacity-90">{say('One thing to try next')}</h2>
            <p className="mt-1 break-words font-display text-[23px] leading-snug">{helped ? say(helped.name) : say('Check in for a few minutes, on good days too.')}</p>
            {helped && <p className="mt-2 text-[16px] leading-relaxed opacity-90">{say('When a day is hard, come back to what helped.')}</p>}
            {(!helped || helped.route) && (
              <Link to={helped?.route ?? '/check-in'} className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-[16px] font-semibold text-[#1f4636] hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest">{say('Start')}</Link>
            )}
          </section>
        )}
        {life.data && <Link to="/progress?tab=life" className={`${link} mt-5`}>{say('Your life')}</Link>}
        <p className="mt-5 text-[14px] leading-relaxed text-muted-foreground">{say('This comes only from what you saved. It does not say why a day was hard, and it is not a diagnosis.')}</p>
      </>
    );
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PhotoHeader image={photo} back={{ label: say('Back'), onClick: onBack }} kicker={say('Your progress report')} title={name} subtitle={profile?.nickname || undefined} />
      <div className="px-1">{body}</div>
    </div>
  );
}
