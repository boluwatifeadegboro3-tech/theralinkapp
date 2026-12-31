import { useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { useRealLifeInsights } from '@/hooks/useRealLifeInsights';
import { BrandLoader } from '@/components/BrandLoader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PartBack } from '@/components/growth/PartBack';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DayPage, MonthPage } from '@/components/growth/MonthPage';
import { ReportPage } from '@/components/growth/ReportPage';
import { lifeReady, fromOwnWords } from '@/lib/lifeEvidence';
import { InsightTabs } from '@/components/growth/InsightSections';
import { SharePage } from '@/components/growth/SharePage';
import { SleepPage } from '@/components/growth/SleepPage';
import { monthName, readDay, readMonth } from '@/lib/progressMonth';
import { useSay } from '@/i18n/plain';

function NotEnoughYet({ text }: { text: string }) {
  const say = useSay();
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-6 text-center">
      <Leaf className="mx-auto h-6 w-6 text-forest" aria-hidden="true" />
      <p className="mt-3 font-display text-lg text-foreground">{say('Keep checking in')}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">{text}</p>
    </div>
  );
}

function ProgressInsights() {
  const say = useSay();
  const real = useRealLifeInsights();
  const paused = real.error instanceof Error && real.error.message === 'insights_paused';
  return (<>
    {paused && (
      <p role="status" className="mb-4 rounded-xl border-l-2 border-primary/60 bg-primary/[0.03] px-4 py-3 text-sm text-muted-foreground">
        {say('Written insights are taking a short pause and will come back on their own. Everything you have logged is safe and still shown below.')}
      </p>
    )}
    {real.isLoading ? <BrandLoader /> : !lifeReady([real.data?.patterns, real.data?.goingWell, real.data?.changing, real.data?.helps]) ? (
      <NotEnoughYet text={say('Shows once you have written about the same things on a few different days.')} />
    ) : (
      <InsightTabs
        real={{ patterns: fromOwnWords(real.data?.patterns), goingWell: fromOwnWords(real.data?.goingWell), changing: fromOwnWords(real.data?.changing) }}
        patterns={[]}
        goingWell={[]}
        changes={[]}
        carrying={[]}
        habitImpacts={[]}
        helps={[]}
        realHelps={fromOwnWords(real.data?.helps)}
      />
    )}
  </>);
}

function Title({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <header>
      <h1 className="font-display text-[34px] leading-tight text-foreground">{children}</h1>
      {hint && <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{hint}</p>}
    </header>
  );
}

export default function Growth() {
  const say = useSay();
  usePageMeta({ title: 'Progress | Theralink', description: 'How you have been' });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [now] = useState(() => new Date());
  const tab = params.get('tab');
  const day = readDay(params.get('day'), now);
  const month = readMonth(params.get('month'), now);
  const name = monthName(month, now);

  let page: ReactNode;
  if (params.has('day') && !day) return <Navigate to="/progress" replace />;
  if (day) page = <><PartBack to={`/progress?month=${day.slice(0, 7)}`} /><DayPage day={day} onDay={(key) => navigate(`/progress?day=${key}`, { replace: true })} /></>;
  else if (tab === 'checks') return <Navigate to="/assessment" replace />;
  else if (tab === 'report') page = <ReportPage key={month} month={month} now={now} name={name} />;
  else if (tab === 'steady') page = <SleepPage key={month} month={month} name={name} />;
  else if (tab === 'more') page = <SharePage key={month} month={month} name={name} />;
  else if (tab === 'life') {
    page = (
      <div className="max-w-3xl space-y-6">
        <PartBack to="/progress" />
        <Title hint={say('Things you mention again and again in what you write.')}>{say('Your life')}</Title>
        <ProgressInsights />
      </div>
    );
  } else {
    page = (
      <div className="space-y-5">
        <Title>{say('Progress')}</Title>
        <MonthPage month={month} now={now} onMonth={(key) => navigate(`/progress?month=${key}`, { replace: true })} onDay={(key) => navigate(`/progress?day=${key}`)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main className="w-full px-5 py-6 sm:px-6 md:py-8 lg:px-8"><div className="mx-auto max-w-5xl">{page}</div></main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
