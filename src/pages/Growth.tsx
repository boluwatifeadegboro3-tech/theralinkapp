import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { ArrowDownRight, ArrowUpRight, Minus, Lock, Sparkles, ChevronDown, Lightbulb, Target, LifeBuoy, NotebookPen, Eye, ThumbsUp } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useJourneyData, type TrendItem, type DailyPoint, type NoticeItem } from '@/hooks/useJourneyData';
import { useActionPatterns, type ActionPatternNotice } from '@/hooks/useActionPatterns';
import { WellbeingWheel } from '@/components/growth/WellbeingWheel';
import { JourneyMonths } from '@/components/growth/JourneyMonths';
import { WellbeingAreasSection } from '@/components/progress/wellbeing/WellbeingAreasSection';

import { RecoveryCard } from '@/components/growth/RecoveryCard';
import { WinsCard } from '@/components/growth/WinsCard';
import { TrackProgressCard } from '@/components/growth/TrackProgressCard';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { WeeklyFeedbackStrip } from '@/components/growth/WeeklyFeedbackStrip';
import { ThemesCard } from '@/components/growth/ThemesCard';
import { PrivacyNote } from '@/components/common/PrivacyNote';


const FOREST_DEEP = 'hsl(var(--forest))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const CREAM = 'hsl(var(--cream))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** The five things people actually ask about, in the order we show them. */
const KEY_MOVER_LABELS = ['Mood', 'Stress', 'Sleep', 'Energy', 'Anxiety'];

type Verdict = 'easier' | 'same' | 'harder' | 'unknown';

function verdictCopy(t: (key: string) => string, v: Verdict) {
  switch (v) {
    case 'easier':
      return t('progress.verdict.easier');
    case 'harder':
      return t('progress.verdict.harder');
    case 'same':
      return t('progress.verdict.same');
    default:
      return t('progress.verdict.unknown');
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

/**
 * A 1-10 mood rating, one bar per day, over the last two weeks. A signal you
 * can see move — never collapsed into a single "score".
 */
function MoodSignalCard({ daily }: { daily: DailyPoint[] }) {
  const { t } = useTranslation('dashboard');
  const points = daily.filter((d) => d.mood !== null).slice(-14);
  if (points.length < 3) return null;
  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {t('progress.moodSignal.title')}
      </p>
      <p className="text-[12.5px] mt-1 mb-3 leading-snug" style={{ color: INK_SOFT }}>
        {t('progress.moodSignal.subtitle')}
      </p>
      <div className="flex items-end gap-1 h-14">
        {points.map((d) => (
          <div
            key={d.date}
            className="flex-1 rounded-t transition-all"
            style={{
              height: `${Math.max(8, ((d.mood ?? 0) / 10) * 100)}%`,
              background: FOREST_DEEP,
              opacity: 0.85,
            }}
            title={`${format(new Date(d.date), 'MMM d')}: ${d.mood}/10`}
          />
        ))}
      </div>
    </div>
  );
}

function NoticeCard({ n }: { n: NoticeItem | ActionPatternNotice }) {
  const basis = 'basis' in n ? n.basis : '';
  return (
    <div className="rounded-2xl p-4" style={CARD}>
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: '#eef6f1' }}>
          <Eye className="h-3.5 w-3.5" style={{ color: FOREST_DEEP }} />
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold" style={{ color: INK }}>{n.title}</p>
          <p className="text-[13px] leading-snug mt-0.5" style={{ color: INK_SOFT }}>{n.body}</p>
          {basis && <p className="text-[11.5px] mt-1.5 italic" style={{ color: MUTED }}>{basis}</p>}
        </div>
      </div>
    </div>
  );
}

/** Recent completed actions with the before/after state and whether they helped — the evidence for "something worth noticing". */
function RecentActionsCard({
  recent,
}: {
  recent: { id: string; actionTitle: string; focusArea: string | null; completedAt: string; foundHelpful: boolean | null }[];
}) {
  const { t } = useTranslation('dashboard');
  if (recent.length === 0) {
    return (
      <p className="text-[13px] leading-relaxed" style={{ color: INK_SOFT }}>
        {t('progress.recentActions.empty')}
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {recent.slice(0, 6).map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-3 py-2" style={{ borderTop: '1px solid #f0ece3' }}>
          <div className="min-w-0">
            <p className="text-[13px] font-medium truncate" style={{ color: INK }}>{r.actionTitle}</p>
            <p className="text-[11.5px]" style={{ color: MUTED }}>
              {format(new Date(r.completedAt), 'MMM d')}{r.focusArea ? ` · ${r.focusArea}` : ''}
            </p>
          </div>
          {r.foundHelpful === true && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium shrink-0" style={{ background: '#eef6f1', color: FOREST_DEEP }}>
              <ThumbsUp className="h-3 w-3" /> {t('progress.recentActions.helped')}
            </span>
          )}
          {r.foundHelpful === false && (
            <span className="inline-flex items-center rounded-full px-2 py-1 text-[11px] font-medium shrink-0" style={{ background: '#fbf3f0', color: '#a8563f' }}>
              {t('progress.recentActions.didntHelp')}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Growth() {
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: 'Your Wellbeing | Theralink',
    description: 'Am I getting better? See where you stand and why.',
  });

  const { data, isLoading } = useJourneyData();
  const { data: patterns } = useActionPatterns();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [numbersOpen, setNumbersOpen] = useState(false);

  // "Something worth noticing" blends the check-in-level patterns already
  // computed by useJourneyData with the action-completion patterns (what
  // tends to help). Capped so this stays a handful of real observations,
  // never a wall of cards.
  const notices = useMemo(() => {
    const fromJourney = (data?.notices ?? []).filter((n) => n.id !== 'early');
    const fromActions = patterns?.notices ?? [];
    return [...fromActions, ...fromJourney].slice(0, 4);
  }, [data?.notices, patterns?.notices]);

  // Derive the headline verdict from the key movers people actually care
  // about (mood, stress, sleep, energy, anxiety) rather than a single score,
  // so the reasoning behind it is transparent below.
  let verdict: Verdict = 'unknown';
  let movers: TrendItem[] = [];
  if (data?.hasEnough) {
    movers = data.trends.filter((tr) => KEY_MOVER_LABELS.includes(tr.label));
    if (movers.length === 0) movers = data.trends.slice(0, 5);
    const score = movers.reduce((sum, tr) => sum + (tr.direction === 'flat' ? 0 : tr.good ? 1 : -1), 0);
    verdict = score > 0 ? 'easier' : score < 0 ? 'harder' : 'same';
  }

  const firstCheckInLabel = data?.firstCheckInAt ? format(new Date(data.firstCheckInAt), 'MMMM') : null;

  // Support copy is derived from the same trend verdict shown in the
  // headline card above, not a separate hidden score — the two could
  // otherwise disagree (a positive trend verdict next to "urgent help"
  // copy keyed off a still-low absolute level the page never shows).
  const supportDesc = !data?.hasEnough
    ? t('progress.supportDesc.notEnough')
    : verdict === 'harder'
      ? t('progress.supportDesc.harder')
      : verdict === 'same'
        ? t('progress.supportDesc.same')
        : t('progress.supportDesc.easier');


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
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>{t('progress.header')}</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-6">
          <NextSessionPill className="w-full" />
          <PrivacyNote />
          <p className="text-[14px] leading-relaxed" style={{ color: INK_SOFT }}>
            {t('progress.subtitle')}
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
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>{t('progress.whereYouAreNow')}</p>

                <div className="rounded-2xl p-6" style={verdictStyle(verdict)}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'inherit', opacity: 0.75 }}>
                    {t('progress.amIGettingBetter')}
                  </p>
                  <p className="text-[24px] font-semibold leading-tight mt-1" style={{ color: verdict === 'same' ? INK : 'inherit' }}>
                    {verdictCopy(t, verdict)}
                  </p>
                  {verdict !== 'unknown' && firstCheckInLabel && (
                    <p className="text-[13.5px] mt-2" style={{ color: verdict === 'same' ? INK_SOFT : 'inherit', opacity: verdict === 'same' ? 1 : 0.85 }}>
                      {t('progress.comparedWithFirst', { month: firstCheckInLabel })}
                    </p>
                  )}
                  {verdict === 'unknown' && (
                    <p className="text-[13.5px] mt-2" style={{ color: INK_SOFT }}>
                      {t('progress.needMoreCheckIns')}
                    </p>
                  )}
                </div>

                <MoodSignalCard daily={data.daily} />

                {data.becoming.length > 0 && (
                  <div className="rounded-2xl p-5" style={CARD}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider mb-2.5" style={{ color: MUTED }}>
                      {t('progress.whoYoureBecoming')}
                    </p>
                    <ul className="space-y-1.5">
                      {data.becoming.map((line) => (
                        <li key={line} className="text-[13.5px] leading-snug flex items-start gap-2" style={{ color: INK }}>
                          <span className="mt-1.5 h-1 w-1 rounded-full shrink-0" style={{ background: FOREST_DEEP }} />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* 2. What's changing */}
              {movers.length > 0 && (
                <section className="space-y-3 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>{t('progress.whatsChanging')}</p>
                  <div className="rounded-2xl overflow-hidden" style={CARD}>
                    <div className="p-5 -mb-2.5">
                      {movers.map((mv) => (
                        <MoverRow key={mv.key} t={mv} />
                      ))}
                    </div>
                    {data.comparisons.some((c) => c.then !== null && c.now !== null) && (
                      <div className="border-t" style={{ borderColor: '#ece9e0' }}>
                        <button
                          type="button"
                          onClick={() => setNumbersOpen((o) => !o)}
                          className="w-full flex items-center justify-between px-5 py-3 text-left"
                          aria-expanded={numbersOpen}
                        >
                          <span className="text-[12.5px] font-medium" style={{ color: INK }}>{t('progress.seeTheNumbers')}</span>
                          <ChevronDown
                            className="h-4 w-4 transition-transform"
                            style={{ color: MUTED, transform: numbersOpen ? 'rotate(180deg)' : 'none' }}
                          />
                        </button>
                        {numbersOpen && (
                          <ul className="px-5 pb-4 space-y-2">
                            {data.comparisons
                              .filter((c) => c.then !== null && c.now !== null)
                              .map((c) => (
                                <li key={c.key} className="text-[13px] leading-snug" style={{ color: INK_SOFT }}>
                                  {c.sentence}
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 2b. Something worth noticing */}
              {notices.length > 0 && (
                <section className="space-y-3 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>{t('progress.somethingWorthNoticing')}</p>
                  <div className="space-y-2.5">
                    {notices.map((n) => (
                      <NoticeCard key={n.id} n={n} />
                    ))}
                  </div>
                </section>
              )}

              {/* 2c. Themes you're working through */}
              <ThemesCard />

              {/* 3. Your months */}
              <section className="space-y-4 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>{t('progress.yourMonths')}</p>
                <JourneyMonths events={data.events} />
                <MonthInReview />
              </section>

              {/* 4. Deeper detail, collapsed by default */}
              <section className="space-y-3 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>{t('progress.deeperDetail')}</p>


              <div className="rounded-2xl overflow-hidden" style={CARD}>

                <button
                  type="button"
                  onClick={() => setDetailsOpen((o) => !o)}
                  className="w-full flex items-center justify-between p-4 text-left"
                  aria-expanded={detailsOpen}
                >
                  <span className="text-[13.5px] font-semibold" style={{ color: INK }}>
                    {t('progress.seeTheDetail')}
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

                    {/* Actions and what's helped */}
                    <div>
                      <p className="text-[12.5px] font-medium mb-2" style={{ color: INK_SOFT }}>
                        {t('progress.actionsTaken')}
                      </p>
                      <RecentActionsCard recent={patterns?.recent ?? []} />
                    </div>

                    {/* Wellbeing wheel */}
                    <div>
                      <p className="text-[12.5px] font-medium mb-2" style={{ color: INK_SOFT }}>
                        {t('progress.wheelCaption')}
                      </p>
                      {data.wheelReady ? (
                        <>
                          <WellbeingWheel points={data.wheel} />
                          {data.wheelGrown.length > 0 && (
                            <p className="text-[12.5px] mt-3 text-center leading-snug" style={{ color: INK }}>
                              {t('progress.biggestGrowth', { areas: data.wheelGrown.join(' and ') })}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-[13px] py-6 text-center leading-relaxed" style={{ color: INK_SOFT }}>
                          {t('progress.wheelFillsIn')}
                        </p>
                      )}
                    </div>

                    {/* Milestones */}
                    <div>
                      <p className="text-[12.5px] font-medium mb-2" style={{ color: INK_SOFT }}>
                        {t('progress.momentsWorthKeeping')}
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
                        {t('progress.eachPartOfWellbeing')}
                      </p>
                      <WellbeingAreasSection />
                    </div>

                    <ShareWithTherapistCard
                      therapistLinkId={data.therapistLinkId}
                      summary={`${verdictCopy(t, verdict)}. ${movers.slice(0, 3).map((m) => m.phrase).join(' ')}`}
                    />

                    <WeeklyFeedbackStrip />
                  </div>
                )}
              </div>
              </section>

              {/* Where to go next */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { href: '/insights', Icon: Lightbulb, title: t('progress.nextLinks.patternsTitle'), desc: t('progress.nextLinks.patternsDesc') },
                  { href: '/focus/goal', Icon: Target, title: t('progress.nextLinks.focusTitle'), desc: t('progress.nextLinks.focusDesc') },
                  { href: '/support', Icon: LifeBuoy, title: t('progress.nextLinks.supportTitle'), desc: supportDesc },
                  { href: '/check-in', Icon: NotebookPen, title: t('progress.nextLinks.checkInTitle'), desc: t('progress.nextLinks.checkInDesc') },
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
