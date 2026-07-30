import { format } from 'date-fns';
import { ArrowDownRight, ArrowUpRight, Minus, Lock, Sparkles } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useJourneyData } from '@/hooks/useJourneyData';
import { WellbeingWheel } from '@/components/growth/WellbeingWheel';

const FOREST_DEEP = '#2d4a3e';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const CREAM = '#f7f4ef';
const BG = '#faf8f3';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

function Section({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-[15px] font-semibold" style={{ color: INK }}>{title}</h2>
        {sub && <p className="text-[12.5px] mt-0.5" style={{ color: INK_SOFT }}>{sub}</p>}
      </div>
      {children}
    </section>
  );
}

export default function Growth() {
  usePageMeta({
    title: 'Your Mental Wellbeing Journey | Theralink',
    description: 'See how you have grown since joining Theralink.',
  });

  const { data, isLoading } = useJourneyData();

  return (
    <div
      className="min-h-screen pb-28 md:pb-0"
      style={{ background: BG, color: INK, fontFamily: "'Outfit', sans-serif" }}
    >
      <header
        className="sticky top-0 z-10 backdrop-blur-sm border-b px-4 py-3 flex items-center gap-3"
        style={{ background: 'rgba(250,248,243,0.92)', borderColor: '#ece9e0' }}
      >
        <SmartBackButton label="" size="icon" ariaLabel="Back" />
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>Your journey</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-3xl mx-auto lg:max-w-none lg:mx-0 space-y-8">
          <NextSessionPill className="w-full" />

          {/* Hero */}
          <div>
            <h2 className="text-[27px] font-semibold leading-tight" style={{ color: INK, letterSpacing: '-0.02em' }}>
              Your Mental Wellbeing Journey
            </h2>
            <p className="text-[14px] mt-1" style={{ color: INK_SOFT }}>
              See how you've grown since joining Theralink.
            </p>
          </div>

          {isLoading || !data ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
              ))}
            </div>
          ) : (
            <div className="space-y-8 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0 lg:items-start">
              {/* Overall progress + score */}
              <div className="rounded-2xl p-5 lg:col-span-2" style={{ background: CREAM, border: '1px solid #ece9e0' }}>
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: MUTED }}>
                  Overall progress
                </p>
                {data.hasEnough && data.overallChange !== null ? (
                  <>
                    <p className="text-[34px] font-semibold leading-none" style={{ color: FOREST_DEEP }}>
                      {data.overallChange > 0 ? '+' : ''}{data.overallChange}%
                    </p>
                    <p className="text-[14px] mt-2 leading-relaxed" style={{ color: INK }}>
                      That's how much your wellbeing has moved since you joined
                      {data.daysSinceJoin > 0 ? `, ${data.daysSinceJoin} days ago` : ''}. It's built from your
                      mood, stress, how often you check in, the tools you use and the goals you set.
                    </p>
                  </>
                ) : (
                  <p className="text-[14px] leading-relaxed" style={{ color: INK }}>
                    Not enough history yet to show a change. Keep checking in and this will fill in on its own.
                  </p>
                )}
                <div className="mt-4 pt-4 border-t flex items-end gap-6" style={{ borderColor: '#e5e0d5' }}>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>Wellbeing score</p>
                    <p className="text-[26px] font-semibold leading-none mt-1" style={{ color: FOREST_DEEP }}>
                      {data.wellbeingScore}<span className="text-[13px] font-normal" style={{ color: MUTED }}> / 100</span>
                    </p>
                  </div>
                  <p className="text-[12px] leading-snug flex-1" style={{ color: INK_SOFT }}>
                    A simple summary of how you've been recently: how your days feel, how much pressure you're
                    under, how often you show up, and the support around you.
                  </p>
                </div>
              </div>

              {/* Timeline */}
              <div className="lg:col-span-1">
                <Section title="Your wellbeing timeline" sub="The story so far, in order.">
                  <div className="rounded-2xl p-5" style={CARD}>
                    <ol className="relative pl-5">
                      <span className="absolute left-[5px] top-1 bottom-1 w-px" style={{ background: '#e5e0d5' }} />
                      {data.events.map((e) => (
                        <li key={e.id} className="relative pb-5 last:pb-0">
                          <span
                            className="absolute -left-5 top-1.5 w-[11px] h-[11px] rounded-full border-2"
                            style={{ background: '#fff', borderColor: FOREST_DEEP }}
                          />
                          <p className="text-[11px]" style={{ color: MUTED }}>
                            {format(new Date(e.date), 'd MMM yyyy')}
                          </p>
                          <p className="text-[14px] font-medium mt-0.5" style={{ color: INK }}>{e.title}</p>
                          <p className="text-[12.5px] mt-0.5 leading-snug" style={{ color: INK_SOFT }}>{e.body}</p>
                        </li>
                      ))}
                      <li className="relative">
                        <span
                          className="absolute -left-5 top-1.5 w-[11px] h-[11px] rounded-full"
                          style={{ background: FOREST_DEEP }}
                        />
                        <p className="text-[11px]" style={{ color: MUTED }}>Today</p>
                        <p className="text-[14px] font-medium mt-0.5" style={{ color: INK }}>Still here, still going</p>
                      </li>
                    </ol>
                  </div>
                </Section>
              </div>

              {/* Trends + wheel */}
              <div className="space-y-8 lg:col-span-1">
                <Section title="Your trends" sub="Where things are heading.">
                  <div className="grid grid-cols-2 gap-3">
                    {data.trends.map((t) => {
                      const Icon = t.direction === 'up' ? ArrowUpRight : t.direction === 'down' ? ArrowDownRight : Minus;
                      const color = t.direction === 'flat' ? MUTED : t.good ? '#2d6a4e' : '#c07060';
                      const word =
                        t.direction === 'flat'
                          ? 'Steady'
                          : t.good
                            ? t.direction === 'up' ? 'Improving' : 'Easing'
                            : t.direction === 'up' ? 'Rising' : 'Slipping';
                      return (
                        <div key={t.key} className="rounded-2xl p-4" style={CARD}>
                          <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>{t.label}</p>
                          <p className="flex items-center gap-1 text-[15px] font-semibold mt-1" style={{ color }}>
                            <Icon className="h-4 w-4" /> {word}
                            {t.percent !== null && <span className="text-[12px] font-normal">{t.percent}%</span>}
                          </p>
                          <p className="text-[11.5px] mt-1 leading-snug" style={{ color: INK_SOFT }}>{t.detail}</p>
                        </div>
                      );
                    })}
                  </div>
                </Section>

                <Section title="Your wellbeing wheel" sub="How wide your life feels right now compared with when you started.">
                  <div className="rounded-2xl p-4" style={CARD}>
                    <WellbeingWheel points={data.wheel} />
                  </div>
                </Section>
              </div>

              {/* Recovery */}
              <div className="lg:col-span-1">
                <Section title="Bouncing back" sub="How long a hard moment takes to settle.">
                  <div className="rounded-2xl p-5" style={CARD}>
                    {data.recoveryStart !== null && data.recoveryNow !== null ? (
                      <>
                        <div className="flex items-end gap-6">
                          <div>
                            <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>When you joined</p>
                            <p className="text-[22px] font-semibold" style={{ color: INK_SOFT }}>{data.recoveryStart} min</p>
                          </div>
                          <div>
                            <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>Now</p>
                            <p className="text-[22px] font-semibold" style={{ color: FOREST_DEEP }}>{data.recoveryNow} min</p>
                          </div>
                        </div>
                        {data.recoveryFaster !== null && data.recoveryFaster > 0 && (
                          <p className="text-[13px] mt-3" style={{ color: INK }}>
                            You settle about <strong>{data.recoveryFaster}% faster</strong> than when you started.
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-[13px]" style={{ color: INK_SOFT }}>
                        Once you've used a calming tool a few times, we'll show how quickly you settle now compared
                        with before.
                      </p>
                    )}
                  </div>
                </Section>
              </div>

              {/* Insights */}
              <div className="lg:col-span-1">
                <Section title="What we notice" sub="In plain words.">
                  <div className="rounded-2xl p-5 space-y-3" style={{ background: CREAM, border: '1px solid #ece9e0' }}>
                    {data.insights.map((line, i) => (
                      <p key={i} className="text-[14px] leading-relaxed" style={{ color: INK }}>{line}</p>
                    ))}
                  </div>
                </Section>
              </div>

              {/* Milestones */}
              <div className="lg:col-span-2">
                <Section title="Milestones" sub="Moments worth keeping.">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {data.milestones.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl p-4"
                        style={{
                          background: m.earned ? '#eef6f1' : '#fff',
                          border: `1px solid ${m.earned ? '#c8e0d4' : '#ece9e0'}`,
                          opacity: m.earned ? 1 : 0.6,
                        }}
                      >
                        {m.earned ? (
                          <Sparkles className="h-4 w-4 mb-2" style={{ color: FOREST_DEEP }} />
                        ) : (
                          <Lock className="h-4 w-4 mb-2" style={{ color: MUTED }} />
                        )}
                        <p className="text-[13px] font-semibold" style={{ color: m.earned ? FOREST_DEEP : INK_SOFT }}>
                          {m.title}
                        </p>
                        <p className="text-[11.5px] mt-1 leading-snug" style={{ color: INK_SOFT }}>{m.body}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              </div>

              {/* Comparison */}
              <div className="lg:col-span-2">
                <Section title="Then and now" sub="The same measures at different points in your journey.">
                  <div className="rounded-2xl overflow-hidden" style={CARD}>
                    <div className="grid grid-cols-4 text-[11px] uppercase tracking-wider px-4 py-2" style={{ color: MUTED, background: CREAM }}>
                      <span>When</span><span>Mood</span><span>Stress</span><span>Check-ins</span>
                    </div>
                    {data.snapshots.map((s) => (
                      <div key={s.label} className="grid grid-cols-4 px-4 py-3 text-[13px] border-t" style={{ borderColor: '#f0ece3', color: INK }}>
                        <span style={{ color: INK_SOFT }}>{s.label}</span>
                        <span>{s.mood !== null ? s.mood.toFixed(1) : '—'}</span>
                        <span>{s.stress !== null ? s.stress.toFixed(1) : '—'}</span>
                        <span>{s.checkIns}</span>
                      </div>
                    ))}
                  </div>
                </Section>
              </div>

              {/* Closing */}
              <div className="lg:col-span-2 rounded-2xl p-6 text-center" style={{ background: FOREST_DEEP }}>
                <p className="text-[18px] font-semibold" style={{ color: '#f7f4ef' }}>Look how far you've come</p>
                <p className="text-[13.5px] mt-2 leading-relaxed" style={{ color: 'rgba(247,244,239,0.82)' }}>
                  {data.totals.checkIns} check-ins, {data.totals.reflections} reflections and{' '}
                  {data.totals.tools} tools used across {data.totals.days} days.
                </p>
                <p className="text-[13.5px] mt-2" style={{ color: 'rgba(247,244,239,0.82)' }}>
                  Every small step mattered. Keep going.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
