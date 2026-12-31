import type { ReactNode } from 'react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { NextStep } from '@/components/growth/NextStep';
import { ReportPart } from '@/components/growth/ReportPart';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { useMoodOverTime } from '@/hooks/useMoodOverTime';
import { useProgressMonth } from '@/hooks/useProgressMonth';
import { moveMonth } from '@/lib/progressMonth';
import { NIGHTS, SLEPT, hardAfterPoorNights, nightsLine, sleepChange } from '@/lib/progressReport';
import { withReturnRoute } from '@/lib/returnRoute';
import { useSay } from '@/i18n/plain';
import photo from '@/assets/topic-sleep.webp';

/** Only about sleep: the month's nights, sleep beside mood and hard days, and the sleep diary. */
export function SleepPage({ month, name }: { month: string; name: string }) {
  const say = useSay();
  const current = useProgressMonth(month);
  const before = useProgressMonth(moveMonth(month, -1));
  const mood = useMoodOverTime();

  let body: ReactNode;
  if ([current, before, mood].some((q) => q.isError && !q.data)) {
    body = <div className="mt-6"><LoadFailed onRetry={() => { void current.refetch(); void before.refetch(); void mood.refetch(); }} /></div>;
  } else if (!current.data || !before.data || !mood.data) {
    body = <div className="flex justify-center py-24"><BrandLoader /></div>;
  } else {
    const days = [...current.data.days.values()];
    const nights = nightsLine(days);
    const changed = sleepChange(days, before.data.days.values());
    const { sleep } = mood.data;
    const better = sleep ? sleep.goodSleepMood - sleep.lowSleepMood : 0;
    body = (
      <>
        <ReportPart title={say('In short')} lines={[nights ? say(NIGHTS[nights]) : say('Shows after a few more check-ins with a sleep rating.'), changed && say(SLEPT[changed])]} />
        <ReportPart title={say('Sleep and mood')} lines={[sleep && (better >= 1 ? say('You feel better after a good night.') : better <= -1 ? say('Sleep has not lifted your mood so far.') : say('You feel much the same after a good or a bad night.'))]} />
        <ReportPart title={say('Hard days')} lines={[hardAfterPoorNights(days) && say('Your hard days often followed a poor night.')]} />
        <NextStep title={say('Keep a sleep diary')} text={say('A few questions each morning. After a few nights it shows what tends to help and what gets in the way.')} to={withReturnRoute('/toolkit?tool=sleep-diary', `/progress?tab=steady&month=${month}`)} />
      </>
    );
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PhotoHeader image={photo} back={{ label: say('Back'), fallback: `/progress?month=${month}` }} title={say('Your sleep')} subtitle={name} />
      <div className="px-1">{body}</div>
    </div>
  );
}
