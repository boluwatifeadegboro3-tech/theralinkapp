import { useState } from 'react';
import { format } from 'date-fns';
import { ArrowDownRight, ArrowUpRight, Minus, Lock, Sparkles, ChevronDown, Lightbulb, Target, LifeBuoy, NotebookPen } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useJourneyData, type TrendItem } from '@/hooks/useJourneyData';
import { WellbeingWheel } from '@/components/growth/WellbeingWheel';
import { JourneyMonths } from '@/components/growth/JourneyMonths';
import { WellbeingAreasSection } from '@/components/progress/wellbeing/WellbeingAreasSection';

import { WellbeingScoreCard } from '@/components/growth/WellbeingScoreCard';
import { RecoveryCard } from '@/components/growth/RecoveryCard';
import { WinsCard } from '@/components/growth/WinsCard';
import { TrackProgressCard } from '@/components/growth/TrackProgressCard';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { WeeklyFeedbackStrip } from '@/components/growth/WeeklyFeedbackStrip';
import { PrivacyNote } from '@/components/common/PrivacyNote';


const FOREST_DEEP = '#2d4a3e';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const CREAM = 'hsl(var(--cream))';
const BG = '#faf8f3';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

/** The five things people actually ask about, in the order we show them. */
const KEY_MOVER_LABELS = ['Mood', 'Stress', 'Sleep', 'Energy', 'Anxiety'];

type Verdict = 'easier' | 'same' | 'harder' | 'unknown';

function verdictCopy(v: Verdict) {
  switch (v) {
    case 'easier':
      return 'Things are easier than they were';
    case 'harder':
      return "It's been harder lately";
    case 'same':
      return 'About the same';
    default:
      return 'Not enough check-ins yet to compare';
  }
}

function verdictStyle(v: Verdict) {
  if (v === 'easier') return { background: '#eef6f1', border: '1px solid #c8e0d4', color: FOREST_DEEP };
  if (v === 'harder') return { background: '#fbf3f0', border: '1px solid #f0d9cd', color: '#a8563f' };
  if (v === 'same') return { background: CREAM, border: '1px solid #ece9e0', color: INK };
  return { background: CREAM, border: '1px solid #ece9e0', color: INK_SOFT };
}

function MoverRow({ t }: { t: TrendItem }) {
  const Icon = t.direction === 'up' ? ArrowUpRight : t.direction === 'down' ? ArrowDownRight : Minus;
  const color = t.direction === 'flat' ? INK_SOFT : t.good ? '#2d6a4e' : '#a8563f';
  return (
    <div className="flex items-start gap-3 py-2.5" style={{ borderTop: '1px solid #f0ece3' }}>
      <span
        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
        style={{ background: t.direction === 'flat' ? '#f0ece3' : t.good ? '#e2f0e8' : '#f7e9e4' }}
      >
        <Icon className="h-3.5 w-3.5" style={{ color }} />
      </span>
      <div className="min-w-0">
        <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{t.label}</p>
        <p className="text-[13px] leading-snug mt-0.5" style={{ color: INK_SOFT }}>{t.phrase}</p>
      </div>
    </div>
  );
}

export default function Growth() {
  usePageMeta({
    title: 'Your Progress | Theralink',
    description: 'Am I getting better? See where you stand and why.',
  });

  const { data, isLoading } = useJourneyData();
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Derive the headline verdict from the key movers people actually care
  // about (mood, stress, sleep, energy, anxiety) rather than a single score,
  // so the reasoning behind it is transparent below.
  let verdict: Verdict = 'unknown';
  let movers: TrendItem[] = [];
  if (data?.hasEnough) {
    movers = data.trends.filter((t) => KEY_MOVER_LABELS.includes(t.label));
    if (movers.length === 0) movers = data.trends.slice(0, 5);
    const score = movers.reduce((sum, t) => sum + (t.direction === 'flat' ? 0 : t.good ? 1 : -1), 0);
    verdict = score > 0 ? 'easier' : score < 0 ? 'harder' : 'same';
  }

  const firstCheckInLabel = data?.firstCheckInAt ? format(new Date(data.firstCheckInAt), 'MMMM') : null;

  // Support is keyed off the current wellbeing score, so it either steadies,
  // targets the weakest areas, or helps hold a good place.
  const wbScore = data?.wellbeingScore ?? 0;
  const supportDesc = !data?.hasEnough
    ? 'Steps for right now, and urgent help.'
    : wbScore < 40
      ? 'Steadying steps for right now, and urgent help.'
      : wbScore < 70
        ? 'Targeted steps for the areas dragging your score.'
        : 'Ways to hold onto where you are.';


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
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>Your mental wellbeing journey</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-6">
          <NextSessionPill className="w-full" />
          <PrivacyNote />
          <p className="text-[14px] leading-relaxed" style={{ color: INK_SOFT }}>
            A plain-language view of how you have felt, what has changed, and what may be shaping your wellbeing.
          </p>


          {isLoading || !data ? (
            <div className="space-y-4">
              {[0, 1].map((i) => (
                <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
              ))}
            </div>
          ) : !data.hasAnyCheckIn ? (
            <EmptyProgressState />
          ) : (
            <>
              {/* 1. Where you are now */}
              <section className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>Where you are now</p>

                <div className="rounded-2xl p-6" style={verdictStyle(verdict)}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'inherit', opacity: 0.75 }}>
                    Am I getting better?
                  </p>
                  <p className="text-[24px] font-semibold leading-tight mt-1" style={{ color: verdict === 'same' ? INK : 'inherit' }}>
                    {verdictCopy(verdict)}
                  </p>
                  {verdict !== 'unknown' && firstCheckInLabel && (
                    <p className="text-[13.5px] mt-2" style={{ color: verdict === 'same' ? INK_SOFT : 'inherit', opacity: verdict === 'same' ? 1 : 0.85 }}>
                      Compared with your first check-ins in {firstCheckInLabel}.
                    </p>
                  )}
                  {verdict === 'unknown' && (
                    <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                      Four check-ins, including at least two earlier check-ins, are needed before we compare change.
                    </p>
                  )}
                </div>

                <WellbeingScoreCard
                  score={data.wellbeingScore}
                  changeSinceJoin={data.scoreSinceJoin}
                  message={data.scoreMessage}
                  hasEnough={data.hasEnough}
                />
              </section>

              {/* 2. What's moved */}
              {movers.length > 0 && (
                <section className="space-y-3 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>What's moved</p>
                  <div className="rounded-2xl p-5" style={CARD}>
                    <div className="-mt-2.5">
                      {movers.map((t) => (
                        <MoverRow key={t.key} t={t} />
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* 3. Your months */}
              <section className="space-y-4 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>Your months</p>
                <JourneyMonths events={data.events} />
                <MonthInReview />
              </section>

              {/* 4. Deeper detail, collapsed by default */}
              <section className="space-y-3 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>Deeper detail</p>


              <div className="rounded-2xl overflow-hidden" style={CARD}>

                <button
                  type="button"
                  onClick={() => setDetailsOpen((o) => !o)}
                  className="w-full flex items-center justify-between p-4 text-left"
                  aria-expanded={detailsOpen}
                >
                  <span className="text-[13.5px] font-semibold" style={{ color: INK }}>
                    See the detail
                  </span>
                  <ChevronDown
                    className="h-4 w-4 transition-transform"
                    style={{ color: MUTED, transform: detailsOpen ? 'rotate(180deg)' : 'none' }}
                  />
                </button>

                {detailsOpen && (
                  <div className="px-4 pb-5 space-y-6 border-t" style={{ borderColor: '#ece9e0' }}>
                    <div className="pt-4 space-y-4">
                      <RecoveryCard
                        start={data.recoveryStart}
                        now={data.recoveryNow}
                        faster={data.recoveryFaster}
                      />
                      <WinsCard wins={data.wins} />
                      <TrackProgressCard tracks={data.trackProgress} />
                    </div>

                    {/* Wellbeing wheel */}
                    <div>
                      <p className="text-[12.5px] font-medium mb-2" style={{ color: INK_SOFT }}>
                        How each part of life feels right now, compared with where you started.
                      </p>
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
                          This fills in once you have a handful of check-ins.
                        </p>
                      )}
                    </div>

                    {/* Milestones */}
                    <div>
                      <p className="text-[12.5px] font-medium mb-2" style={{ color: INK_SOFT }}>
                        Moments worth keeping
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {data.milestones.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-xl p-3"
                            style={{
                              background: m.earned ? '#eef6f1' : CREAM,
                              border: `1px solid ${m.earned ? '#c8e0d4' : '#ece9e0'}`,
                              opacity: m.earned ? 1 : 0.6,
                            }}
                          >
                            {m.earned ? (
                              <Sparkles className="h-3.5 w-3.5 mb-1.5" style={{ color: FOREST_DEEP }} />
                            ) : (
                              <Lock className="h-3.5 w-3.5 mb-1.5" style={{ color: MUTED }} />
                            )}
                            <p className="text-[12px] font-semibold" style={{ color: m.earned ? FOREST_DEEP : INK_SOFT }}>
                              {m.title}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Each part of your wellbeing */}
                    <div>
                      <p className="text-[12.5px] font-medium mb-2" style={{ color: INK_SOFT }}>
                        Each part of your wellbeing
                      </p>
                      <WellbeingAreasSection />
                    </div>

                    <ShareWithTherapistCard
                      therapistLinkId={data.therapistLinkId}
                      summary={`${verdictCopy(verdict)}. Wellbeing score ${data.wellbeingScore}/100${
                        data.scoreSinceJoin ? ` (${data.scoreSinceJoin > 0 ? '+' : ''}${data.scoreSinceJoin} since I joined)` : ''
                      }. ${movers.slice(0, 3).map((m) => m.phrase).join(' ')}`}
                    />

                    <WeeklyFeedbackStrip />
                  </div>
                )}
              </div>
              </section>

              {/* Where to go next */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { href: '/insights', Icon: Lightbulb, title: 'Patterns', desc: 'What tends to show up together.' },
                  { href: '/focus/goal', Icon: Target, title: 'Your focus', desc: 'One area, one starting point.' },
                  { href: '/support', Icon: LifeBuoy, title: 'Support', desc: supportDesc },
                  { href: '/check-in', Icon: NotebookPen, title: 'Check in', desc: 'Add today to your record.' },
                ].map(({ href, Icon, title, desc }) => (
                  <a key={href} href={href} className="block rounded-2xl p-4" style={{ ...CARD }}>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full mb-3" style={{ background: CREAM }}>
                      <Icon className="h-4 w-4" style={{ color: FOREST_DEEP }} />
                    </span>
                    <p className="text-[15px] font-semibold leading-tight" style={{ color: INK }}>{title}</p>
                    <p className="text-[13px] mt-1 leading-snug" style={{ color: INK_SOFT }}>{desc}</p>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
