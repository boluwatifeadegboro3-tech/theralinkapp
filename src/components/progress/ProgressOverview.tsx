import { useState } from 'react';
import { useProgressMetrics, RANGE_PREVIOUS_LABEL, type ProgressRange } from '@/hooks/useProgressMetrics';
import { RangeTabs } from './RangeTabs';
import { TodayVitalsCard } from './TodayVitalsCard';
import { MetricTrendCard } from './MetricTrendCard';
import { CheckInGridCard } from './CheckInGridCard';
import { AssessmentTrendCard } from './AssessmentTrendCard';

const INK = '#1a1a14';
const MUTED = '#9e9889';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

/**
 * The measured half of the Progress page: today's vitals, mood, sleep,
 * energy and stress over a chosen window, consistency, and questionnaires.
 */
export function ProgressOverview() {
  const [range, setRange] = useState<ProgressRange>('week');
  const { data, isLoading } = useProgressMetrics(range);
  const previousLabel = RANGE_PREVIOUS_LABEL[range];

  return (
    <section className="space-y-4">
      <RangeTabs value={range} onChange={setRange} />

      {isLoading || !data ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
          ))}
        </div>
      ) : (
        <>
          <TodayVitalsCard today={data.today} />

          {data.pattern && (
            <div className="rounded-2xl p-4" style={{ background: '#f7f4ef', border: '1px solid #ece9e0' }}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                A pattern we noticed
              </p>
              <p className="text-[13.5px] mt-1 leading-snug" style={{ color: INK }}>{data.pattern}</p>
            </div>
          )}

          <MetricTrendCard series={data.series.mood} previousLabel={previousLabel} />
          <MetricTrendCard series={data.series.sleep} previousLabel={previousLabel} />
          <MetricTrendCard series={data.series.energy} previousLabel={previousLabel} />
          <MetricTrendCard series={data.series.stress} previousLabel={previousLabel} />

          <CheckInGridCard
            grid={data.grid}
            daysWithCheckIn={data.daysWithCheckIn}
            daysInRange={data.daysInRange}
          />

          {data.assessments.length > 0 ? (
            data.assessments.map((a) => <AssessmentTrendCard key={a.key} series={a} />)
          ) : (
            <div className="rounded-2xl p-5" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                Questionnaires
              </p>
              <p className="text-[13.5px] mt-1.5 leading-snug" style={{ color: INK }}>
                You have not completed a questionnaire yet. PHQ-9, GAD-7 and WHO-5 give this page a
                clinical anchor alongside your daily check-ins.
              </p>
              <a href="/assessments" className="text-[12.5px] font-medium mt-2 inline-block" style={{ color: '#2d6a4e' }}>
                Take one now
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
}
