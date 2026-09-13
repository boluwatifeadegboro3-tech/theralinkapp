import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {title}
      </p>
      {children}
    </section>
  );
}

/**
 * One quiet line of wellbeing over the period. Supporting evidence for the
 * sentence above it — never the headline.
 */
function QuietLine({ daily }: { daily: DayPoint[] }) {
  const points = daily.filter((d) => d.value != null) as { date: string; value: number }[];
  if (points.length < 3) return null;

  const w = 100;
  const h = 28;
  const firstIndex = daily.findIndex((d) => d.value != null);
  const span = Math.max(1, daily.length - 1 - firstIndex);
  const coords = daily
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => d.value != null)
    .map(({ d, i }) => {
      const x = ((i - firstIndex) / span) * w;
      const y = h - ((d.value as number) / 10) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="mt-4 h-16 w-full"
      role="img"
      aria-label="How you have been over this period"
    >
      <polyline
        points={coords}
        fill="none"
        stroke={FOREST}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        opacity={0.75}
      />
    </svg>
  );
}

function ChangeRow({ item }: { item: ChangeItem }) {
  const Icon = item.direction === 'up' ? ArrowUpRight : item.direction === 'down' ? ArrowDownRight : Minus;
  const color = item.direction === 'flat' ? INK_SOFT : item.good ? 'var(--positive-fg)' : 'var(--negative-fg)';
  const bg = item.direction === 'flat' ? 'var(--neutral-skeleton)' : item.good ? 'var(--positive-bg)' : 'var(--negative-bg)';
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderTop: '1px solid var(--neutral-skeleton)' }}>
      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: bg }}>
        <Icon className="h-3.5 w-3.5" style={{ color }} />
      </span>
      <p className="text-[13.5px] leading-snug" style={{ color: INK }}>
        {item.sentence}
      </p>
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

  return (
    <div className="min-h-screen pb-28 md:pb-0" style={{ background: CREAM, color: INK, fontFamily: "'Outfit', sans-serif" }}>
      <PageHeader title={t('progress.header')} />

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-7">
          <NextSessionPill className="w-full" />
          <PrivacyNote />

          {/* Range */}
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
              {/* 1. How have you been lately */}
              <Section title="How you've been lately">
                <div className="rounded-2xl p-6" style={CARD}>
                  <p className="text-[18px] leading-snug font-medium" style={{ color: INK }}>
                    {data.summary}
                  </p>
                  <QuietLine daily={data.daily} />
                </div>
              </Section>

              {/* 2. What's changing */}
              {data.changes.length > 0 && (
                <Section title="What's changing">
                  <div className="rounded-2xl px-5 py-2" style={CARD}>
                    {data.changes.map((c) => (
                      <ChangeRow key={c.key} item={c} />
                    ))}
                  </div>
                  <p className="text-[12px] px-1 leading-snug" style={{ color: MUTED }}>
                    Compared with your own {RANGES.find((r) => r.value === range)?.label.toLowerCase()} before this.
                  </p>
                </Section>
              )}

              {/* 3. What you keep coming back to */}
              {data.themes.length > 0 && (
                <Section title="What you keep coming back to">
                  <div className="rounded-2xl p-5 space-y-3" style={CARD}>
                    {data.themes.map((theme) => (
                      <div key={theme.theme} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13.5px]">
                          <span style={{ color: INK }}>{formatFeelingTagWithEmoji(theme.theme)}</span>
                          <span className="text-[11.5px]" style={{ color: MUTED }}>
                            {theme.count === 1 ? '1 time' : `${theme.count} times`}
                            {theme.recent > 0 ? ` · ${theme.recent} recently` : ''}
                          </span>
                        </div>
                        <div className="h-1 rounded-full" style={{ background: 'var(--neutral-skeleton)' }}>
                          <div
                            className="h-1 rounded-full"
                            style={{
                              width: `${Math.max(6, (theme.count / data.themes[0].count) * 100)}%`,
                              background: FOREST,
                              opacity: 0.75,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* 4. What helps you */}
              {data.helps.length > 0 && (
                <Section title="What helps you">
                  <div className="rounded-2xl p-5 space-y-3" style={CARD}>
                    {data.helps.map((h) => (
                      <div key={h.label}>
                        <p className="text-[13.5px] leading-snug" style={{ color: INK }}>
                          {h.sentence}
                        </p>
                        <p className="text-[11.5px] mt-0.5" style={{ color: MUTED }}>
                          Noticed {h.occurrences} times. It's an observation, not a rule.
                        </p>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              <MonthInReview />
              <WeeklyFeedbackStrip />
            </>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
