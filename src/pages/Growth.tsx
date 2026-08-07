import { useState } from 'react';
import { format } from 'date-fns';
import { ArrowDownRight, ArrowUpRight, Minus, Lock, Sparkles, Info, Quote, ShieldAlert, ArrowRight } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useJourneyData } from '@/hooks/useJourneyData';
import { useUserIntelligence } from '@/hooks/useUserIntelligence';
import { WellbeingWheel } from '@/components/growth/WellbeingWheel';

const FOREST_DEEP = '#2d4a3e';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const CREAM = '#f7f4ef';
const BG = '#faf8f3';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

/** Small "what is this?" toggle used on every section. */
function InfoNote({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="What does this mean?"
        className="inline-flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
        style={{ color: MUTED }}
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <p className="basis-full text-[12px] leading-snug mt-1 rounded-xl px-3 py-2" style={{ color: INK_SOFT, background: CREAM }}>
          {text}
        </p>
      )}
    </>
  );
}

function Section({
  title,
  sub,
  info,
  children,
}: {
  title: string;
  sub?: string;
  info?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[15px] font-semibold" style={{ color: INK }}>{title}</h2>
        {info && <InfoNote text={info} />}
        {sub && <p className="basis-full text-[12.5px] -mt-0.5" style={{ color: INK_SOFT }}>{sub}</p>}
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
  const { data: intelligence, loading: intelLoading } = useUserIntelligence();
  const flags = intelligence?.predictive_flags;
  const riskOfDip = flags?.risk_of_dip ?? false;
  const helpfulTools = flags?.helpful_tools ?? [];
  const helpfulRoutes = flags?.helpful_before_routes ?? [];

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
              {/* The one thing worth knowing today */}
              <div className="lg:col-span-2 rounded-2xl p-5 flex gap-3" style={{ background: '#eef6f1', border: '1px solid #c8e0d4' }}>
                <Quote className="h-5 w-5 shrink-0" style={{ color: FOREST_DEEP }} />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST_DEEP }}>
                    The headline
                  </p>
                  <p className="text-[17px] font-semibold leading-snug mt-1" style={{ color: INK }}>
                    {data.headline}
                  </p>
                </div>
              </div>

              {/* Wellbeing score */}
              <div className="rounded-2xl p-5 lg:col-span-2" style={{ background: CREAM, border: '1px solid #ece9e0' }}>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    Wellbeing score
                  </p>
                  <InfoNote text="A single number out of 100 built from four things: how you rate your mood, how much stress you report, how often you check in, and the support you use (tools, reflections, a therapist). Higher is better. It only starts moving once you have a few check-ins." />
                </div>

                {data.hasAnyCheckIn ? (
                  <>
                    <div className="flex items-end gap-3 flex-wrap">
                      <p className="text-[40px] font-semibold leading-none" style={{ color: FOREST_DEEP }}>
                        {data.wellbeingScore}
                        <span className="text-[15px] font-normal" style={{ color: MUTED }}> / 100</span>
                      </p>
                      {data.scoreSinceJoin !== null && (
                        <span
                          className="inline-flex items-center gap-1 text-[13px] font-medium rounded-full px-2.5 py-1"
                          style={{
                            color: data.scoreSinceJoin >= 0 ? '#2d6a4e' : '#a8563f',
                            background: data.scoreSinceJoin >= 0 ? '#e2f0e8' : '#f7e9e4',
                          }}
                        >
                          {data.scoreSinceJoin >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                          {data.scoreSinceJoin >= 0 ? '+' : ''}{data.scoreSinceJoin} since your first check-ins
                        </span>
                      )}
                      {data.scoreVsLastMonth !== null && (
                        <span className="text-[12.5px]" style={{ color: INK_SOFT }}>
                          {data.scoreVsLastMonth >= 0 ? '+' : ''}{data.scoreVsLastMonth} vs last month
                        </span>
                      )}
                    </div>
                    <p className="text-[14px] mt-3 leading-relaxed" style={{ color: INK }}>
                      {data.scoreMessage}
                    </p>
                  </>
                ) : (
                  <p className="text-[14px] leading-relaxed" style={{ color: INK }}>
                    Your score starts building after your first check-in. One honest minute is all it takes to begin.
                  </p>
                )}
              </div>

              {/* Who you're becoming */}
              {data.becoming.length > 0 && (
                <div className="lg:col-span-1">
                  <Section
                    title="Who you're becoming"
                    sub="Changes in how you handle life, not just numbers."
                    info="These are drawn from what you actually do: how often you check in, when you reach for a tool, whether you write things down, and how quickly hard moments settle."
                  >
                    <div className="rounded-2xl p-5 space-y-2.5" style={CARD}>
                      {data.becoming.map((line, i) => (
                        <p key={i} className="text-[14px] leading-relaxed flex gap-2" style={{ color: INK }}>
                          <span style={{ color: FOREST_DEEP }}>•</span>
                          {line}
                        </p>
                      ))}
                    </div>
                  </Section>
                </div>
              )}

              {/* Trends */}
              <div className="lg:col-span-1">
                <Section
                  title="Your trends"
                  sub="Where each area is heading."
                  info="Each card compares your last 14 days of check-ins with your first two weeks of check-ins. Green means the change is in a helpful direction. A percentage shows how big the change is."
                >
                  {data.trends.length === 0 ? (
                    <div className="rounded-2xl p-4" style={CARD}>
                      <p className="text-[13px] leading-snug" style={{ color: INK_SOFT }}>
                        Your trends start once you have a few check-ins. Each check-in adds a point
                        to compare, so this fills in over your first couple of weeks.
                      </p>
                    </div>
                  ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {data.trends.map((t) => {
                      const Icon = t.direction === 'up' ? ArrowUpRight : t.direction === 'down' ? ArrowDownRight : Minus;
                      const color = t.direction === 'flat' ? INK_SOFT : t.good ? '#2d6a4e' : '#a8563f';
                      return (
                        <div key={t.key} className="rounded-2xl p-4" style={CARD}>
                          <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>{t.label}</p>
                          <p className="flex items-center gap-1.5 text-[14.5px] font-semibold mt-1 leading-snug" style={{ color }}>
                            <Icon className="h-4 w-4 shrink-0" /> {t.phrase}
                          </p>
                          {t.percent !== null && (
                            <p className="text-[12px] mt-0.5" style={{ color }}>
                              {t.percent}% change
                            </p>
                          )}
                          <p className="text-[11.5px] mt-1 leading-snug" style={{ color: INK_SOFT }}>{t.detail}</p>
                        </div>
                      );
                    })}
                  </div>
                  )}

                </Section>
              </div>

              {/* Wheel */}
              <div className="lg:col-span-1">
                <Section
                  title="Your wellbeing wheel"
                  sub="How full each part of life feels right now."
                  info="Each spoke is one area of wellbeing, scored from the centre (0, struggling) to the edge (100, thriving). The solid green shape is today. The dashed line is where you were when you started, so the gap between them is your growth."
                >
                  <div className="rounded-2xl p-4" style={CARD}>
                    {data.wheelReady ? (
                      <>
                        <WellbeingWheel points={data.wheel} />
                        {data.wheelGrown.length > 0 && (
                          <p className="text-[12.5px] mt-3 text-center leading-snug" style={{ color: INK }}>
                            Biggest growth: <strong>{data.wheelGrown.join(' and ')}</strong>.
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-[13px] py-6 text-center leading-relaxed" style={{ color: INK_SOFT }}>
                        Your wheel appears once you have a handful of check-ins. It needs a starting point before it can
                        show you movement.
                      </p>
                    )}
                  </div>
                </Section>
              </div>

              {/* What we notice */}
              <div className="lg:col-span-1">
                <Section
                  title="What we notice"
                  sub="Patterns in your own data, in plain words."
                  info="These are observations Theralink draws by comparing your check-ins with what you did around them. They are patterns, not diagnoses, and your therapist remains the clinical voice."
                >
                  <div className="space-y-3">
                    {data.notices.map((n) => (
                      <div key={n.id} className="rounded-2xl p-4" style={CARD}>
                        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST_DEEP }}>
                          {n.title}
                        </p>
                        <p className="text-[14px] mt-1.5 leading-relaxed" style={{ color: INK }}>{n.body}</p>
                        <p className="text-[11.5px] mt-1.5" style={{ color: MUTED }}>{n.basis}</p>
                      </div>
                    ))}
              </div>
              </Section>
            </div>

              {/* What might help */}
              <div className="lg:col-span-1">
                <Section
                  title="What might help"
                  sub="Based on what you’ve done before and where you are now."
                  info="Theralink looks for tools that came before your mood improved, and flags when recent check-ins suggest a dip may be coming."
                >
                  <div className="space-y-3">
                    {riskOfDip && (
                      <div
                        className="rounded-2xl p-4"
                        style={{ background: '#fbf3f0', border: '1px solid #f0d9cd' }}
                      >
                        <div className="flex items-start gap-2.5">
                          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" style={{ color: '#a8563f' }} />
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#a8563f' }}>
                              We noticed
                            </p>
                            <p className="text-[14px] mt-1 leading-relaxed" style={{ color: INK }}>
                              {flags?.risk_reason || 'Your recent patterns suggest a dip may be coming.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {helpfulTools.length > 0 && (
                      <div className="rounded-2xl p-4" style={CARD}>
                        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST_DEEP }}>
                          What helped before
                        </p>
                        <div className="mt-2 space-y-2">
                          {helpfulTools.map((tool, i) => {
                            const route = helpfulRoutes[i] || '/therapeutic-tools';
                            return (
                              <a
                                key={tool}
                                href={route}
                                className="flex items-center justify-between rounded-xl p-3 text-[13.5px] font-medium transition-colors hover:bg-black/[0.03]"
                                style={{ background: CREAM, color: FOREST_DEEP }}
                              >
                                <span className="capitalize">{tool.replace(/_/g, ' ')}</span>
                                <ArrowRight className="h-4 w-4" />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {!riskOfDip && helpfulTools.length === 0 && (
                      <div className="rounded-2xl p-4" style={CARD}>
                        <p className="text-[13px] leading-relaxed" style={{ color: INK_SOFT }}>
                          As you use more tools and check in more, Theralink will notice which ones come before your mood lifts and surface them here.
                        </p>
                      </div>
                    )}
                  </div>
                </Section>
              </div>

              {/* Then and now */}
              <div className="lg:col-span-1">
                <Section
                  title="Then and now"
                  sub="The same measures, compared side by side."
                  info="Each row names what is measured, the scale it uses, and which direction is the good one, so a number never sits on its own without meaning."
                >
                  <div className="space-y-3">
                    {data.comparisons.map((c) => {
                      const color = c.good === null ? INK_SOFT : c.good ? '#2d6a4e' : '#a8563f';
                      const Icon = c.direction === 'up' ? ArrowUpRight : c.direction === 'down' ? ArrowDownRight : Minus;
                      return (
                        <div key={c.key} className="rounded-2xl p-4" style={CARD}>
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{c.measure}</p>
                            <span className="text-[11px]" style={{ color: MUTED }}>{c.scale}</span>
                          </div>
                          <div className="flex items-center gap-3 mt-3">
                            <div className="flex-1">
                              <p className="text-[10.5px] uppercase tracking-wider" style={{ color: MUTED }}>{c.thenLabel}</p>
                              <p className="text-[20px] font-semibold" style={{ color: INK_SOFT }}>
                                {c.then === null ? '—' : Number.isInteger(c.then) ? c.then : c.then.toFixed(1)}
                              </p>
                            </div>
                            <Icon className="h-4 w-4 shrink-0" style={{ color }} />
                            <div className="flex-1 text-right">
                              <p className="text-[10.5px] uppercase tracking-wider" style={{ color: MUTED }}>{c.nowLabel}</p>
                              <p className="text-[20px] font-semibold" style={{ color: FOREST_DEEP }}>
                                {c.now === null ? '—' : Number.isInteger(c.now) ? c.now : c.now.toFixed(1)}
                              </p>
                            </div>
                          </div>
                          <p className="text-[12.5px] mt-2 leading-snug" style={{ color: INK }}>{c.sentence}</p>
                        </div>
                      );
                    })}
                  </div>
                </Section>
              </div>

              {/* Timeline */}
              <div className="lg:col-span-1">
                <Section
                  title="Your wellbeing timeline"
                  sub="The story so far, in order."
                  info="Key moments from your own history: when you joined, your first check-in, your first reflection, and the turning points since."
                >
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

              {/* Milestones */}
              <div className="lg:col-span-2">
                <Section
                  title="Moments worth keeping"
                  sub="What you have already done."
                  info="Milestones celebrate things you did, not scores you hit. Faded ones are still ahead of you."
                >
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

              {/* Year in review */}
              {data.yearReport && (
                <div className="lg:col-span-2">
                  <Section
                    title="Your year on Theralink"
                    sub="A look back across the last twelve months."
                    info="This appears once you have been with Theralink for a year. It gathers everything you did across that time into one place."
                  >
                    <div className="rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-3 gap-4" style={CARD}>
                      {[
                        ['Days you showed up', String(data.yearReport.daysShownUp)],
                        ['Reflections written', String(data.yearReport.reflections)],
                        ['Hard moments you moved through', String(data.yearReport.hardMoments)],
                        ['Times you used a tool', String(data.yearReport.tools)],
                        ['Milestones reached', String(data.yearReport.milestones)],
                        [
                          'Mood change',
                          data.yearReport.moodChange === null
                            ? '—'
                            : `${data.yearReport.moodChange > 0 ? '+' : ''}${data.yearReport.moodChange} / 10`,
                        ],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <p className="text-[22px] font-semibold" style={{ color: FOREST_DEEP }}>{value}</p>
                          <p className="text-[11.5px] leading-snug" style={{ color: INK_SOFT }}>{label}</p>
                        </div>
                      ))}
                    </div>
                  </Section>
                </div>
              )}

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
