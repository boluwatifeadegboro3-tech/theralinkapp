import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, type StoryRange, type DayPoint, type ChangeItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { WeeklyFeedbackStrip } from '@/components/growth/WeeklyFeedbackStrip';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';

const FOREST = 'hsl(var(--forest))';
const FOREST_DEEP = 'hsl(var(--forest-deep))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CREAM = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

const RANGES: { value: StoryRange; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '1y', label: '1 year' },
];

/**
 * Each day in the period as one soft mark: darker when the day sat heavier,
 * hollow when nothing was written. Readable at a glance, no axes, no score.
 */
function Rhythm({ daily }: { daily: DayPoint[] }) {
  const days = useMemo(() => (daily.length > 42 ? daily.slice(-42) : daily), [daily]);
  if (!days.length) return null;

  const label = (d: DayPoint) =>
    d.value == null
      ? `${d.date}: nothing written`
      : `${d.date}: ${d.value} out of 10`;

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-1.5" role="img" aria-label="Your days in this period">
        {days.map((d) => {
          const v = d.value;
          const filled = v != null;
          // 1 (heavy) -> strong tint, 10 (light) -> faint tint.
          const weight = filled ? Math.min(1, Math.max(0.18, (11 - (v as number)) / 11)) : 0;
          return (
            <span
              key={d.date}
              title={label(d)}
              className="h-3.5 w-3.5 rounded-[4px]"
              style={
                filled
                  ? { background: FOREST, opacity: 0.25 + weight * 0.7 }
                  : { border: '1px solid var(--neutral-skeleton)' }
              }
            />
          );
        })}
      </div>
      <div className="mt-2.5 flex items-center gap-3 text-[11px]" style={{ color: MUTED }}>
        <span>Lighter days</span>
        <span className="flex items-center gap-1">
          {[0.25, 0.45, 0.65, 0.85].map((o) => (
            <span key={o} className="h-2 w-2 rounded-[3px]" style={{ background: FOREST, opacity: o }} />
          ))}
        </span>
        <span>Heavier days</span>
      </div>
    </div>
  );
}

function ChangeRow({ item }: { item: ChangeItem }) {
  const tone =
    item.direction === 'flat'
      ? { dot: 'var(--neutral-caption)', word: 'Holding' }
      : item.good
        ? { dot: 'var(--positive-fg)', word: 'Easing' }
        : { dot: 'var(--negative-fg)', word: 'Watch' };
  return (
    <div className="flex items-start gap-3 py-3.5" style={{ borderTop: '1px solid var(--neutral-skeleton)' }}>
      <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full" style={{ background: tone.dot }} />
      <div className="min-w-0">
        <p className="text-[14px] leading-snug" style={{ color: INK }}>{item.sentence}</p>
        <p className="text-[11.5px] mt-0.5" style={{ color: MUTED }}>{tone.word}</p>
      </div>
    </div>
  );
}

export default function Growth() {
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: 'Your Wellbeing | Theralink',
    description: 'How you have been, what is changing, and what seems to help.',
  });

  const [range, setRange] = useState<StoryRange>('30d');
  const { data, isLoading } = useProgressStory(range);
  const rangeLabel = RANGES.find((r) => r.value === range)?.label.toLowerCase() ?? '';

  return (
    <div className="min-h-screen pb-28 md:pb-0" style={{ background: CREAM, color: INK, fontFamily: "'Outfit', sans-serif" }}>
      <PageHeader title={t('progress.header')} />

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <NextSessionPill className="w-full" />

          <div className="flex gap-1.5" role="tablist" aria-label="Time range">
            {RANGES.map((r) => {
              const active = r.value === range;
              return (
                <button
                  key={r.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRange(r.value)}
                  className="flex-1 rounded-full px-3 py-2 text-[12.5px] font-medium transition-colors"
                  style={
                    active
                      ? { background: FOREST, color: 'hsl(var(--card))' }
                      : { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))', color: INK_SOFT }
                  }
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {isLoading || !data ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
              ))}
            </div>
          ) : !data.hasAnyCheckIn ? (
            <EmptyProgressState />
          ) : (
            <>
              {/* The headline: one sentence, in plain words, then the days behind it. */}
              <section className="rounded-3xl p-6" style={CARD}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: MUTED }}>
                  Last {rangeLabel}
                </p>
                <p
                  className="mt-2 text-[21px] leading-snug"
                  style={{ color: FOREST_DEEP, fontFamily: "'Cormorant Garamond', serif" }}
                >
                  {data.summary}
                </p>
                <Rhythm daily={data.daily} />
              </section>

              {data.changes.length > 0 && (
                <section>
                  <h2 className="text-[15px] font-semibold mb-2 px-1" style={{ color: INK }}>
                    What&rsquo;s changing
                  </h2>
                  <div className="rounded-3xl px-5 py-1.5" style={CARD}>
                    {data.changes.map((c) => (
                      <ChangeRow key={c.key} item={c} />
                    ))}
                  </div>
                  <p className="text-[12px] px-1 pt-2 leading-snug" style={{ color: MUTED }}>
                    Compared only with your own {rangeLabel} before this.
                  </p>
                </section>
              )}

              {data.themes.length > 0 && (
                <section>
                  <h2 className="text-[15px] font-semibold mb-2 px-1" style={{ color: INK }}>
                    What you keep coming back to
                  </h2>
                  <div className="rounded-3xl p-5" style={CARD}>
                    <div className="flex flex-wrap gap-2">
                      {data.themes.map((theme, i) => (
                        <span
                          key={theme.theme}
                          className="rounded-full px-3.5 py-1.5"
                          style={{
                            background: 'hsl(var(--cream))',
                            border: '1px solid var(--neutral-divider)',
                            color: i === 0 ? FOREST_DEEP : INK_SOFT,
                            fontSize: i === 0 ? 15 : i < 3 ? 13.5 : 12.5,
                            fontWeight: i === 0 ? 600 : 500,
                          }}
                        >
                          {formatFeelingTagWithEmoji(theme.theme)}
                          <span className="ml-1.5 text-[11px]" style={{ color: MUTED }}>
                            ×{theme.count}
                          </span>
                        </span>
                      ))}
                    </div>
                    <p className="text-[12px] mt-4 leading-snug" style={{ color: MUTED }}>
                      Drawn from your own words, the tools you opened and what you did afterwards.
                    </p>
                  </div>
                </section>
              )}

              {data.helps.length > 0 && (
                <section>
                  <h2 className="text-[15px] font-semibold mb-2 px-1" style={{ color: INK }}>
                    What seems to help
                  </h2>
                  <div className="rounded-3xl p-5 space-y-4" style={CARD}>
                    {data.helps.map((h) => (
                      <div key={h.label}>
                        <p className="text-[14px] leading-snug" style={{ color: INK }}>{h.sentence}</p>
                        <p className="text-[11.5px] mt-1" style={{ color: MUTED }}>
                          Noticed {h.occurrences} times. Something to notice, not a rule.
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <MonthInReview />
              <WeeklyFeedbackStrip />
              <PrivacyNote />
            </>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
