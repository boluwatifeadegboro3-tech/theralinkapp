import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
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
 * The measured half of the Progress page, kept deliberately small:
 * today's vitals, one mood trend, consistency, and a plain-English pattern.
 * Sleep, energy, stress and questionnaires live behind "More detail".
 */
export function ProgressOverview() {
  const [range, setRange] = useState<ProgressRange>('week');
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useProgressMetrics(range);
  const previousLabel = RANGE_PREVIOUS_LABEL[range];

  return (
    <section className="space-y-4">
      <RangeTabs value={range} onChange={setRange} />

      {isLoading || !data ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-36 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
          ))}
        </div>
      ) : (
        <>
          <TodayVitalsCard today={data.today} />

          <MetricTrendCard series={data.series.mood} previousLabel={previousLabel} />

          <CheckInGridCard
            grid={data.grid}
            daysWithCheckIn={data.daysWithCheckIn}
            daysInRange={data.daysInRange}
          />

          {data.pattern && (
            <div className="rounded-2xl p-4" style={{ background: 'hsl(var(--cream))', border: '1px solid #ece9e0' }}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                A pattern we noticed
              </p>
              <p className="text-[13.5px] mt-1 leading-snug" style={{ color: INK }}>{data.pattern}</p>
            </div>
          )}

          <div className="rounded-2xl overflow-hidden" style={CARD}>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="w-full flex items-center justify-between p-4 text-left"
              aria-expanded={open}
            >
              <span className="text-[13.5px] font-semibold" style={{ color: INK }}>
                More detail: sleep, energy, stress and questionnaires
              </span>
              <ChevronDown
                className="h-4 w-4 transition-transform"
                style={{ color: MUTED, transform: open ? 'rotate(180deg)' : 'none' }}
              />
            </button>

            {open && (
              <div className="px-4 pb-4 pt-1 space-y-4 border-t" style={{ borderColor: '#ece9e0' }}>
                <MetricTrendCard series={data.series.sleep} previousLabel={previousLabel} />
                <MetricTrendCard series={data.series.energy} previousLabel={previousLabel} />
                <MetricTrendCard series={data.series.stress} previousLabel={previousLabel} />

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
                    <a href="/assessment" className="text-[12.5px] font-medium mt-2 inline-block" style={{ color: '#2d6a4e' }}>
                      Take one now
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
