import { useMemo, useState } from 'react';
import { format, startOfWeek, addDays } from 'date-fns';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useGrowthData } from '@/hooks/useGrowthData';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';
import { WeeklyDiscoveriesCard } from '@/components/dashboard/WeeklyDiscoveriesCard';
import { GrowthTimeline } from '@/components/growth/GrowthTimeline';
import { MentalTwinTrends } from '@/components/growth/MentalTwinTrends';
import { WellbeingDimensionsSection } from '@/components/wellbeing/WellbeingDimensionsSection';

const FOREST_DEEP = '#2d4a3e';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const CREAM = '#f7f4ef';
const BG = '#faf8f3';

const moodColor = (val: number) => {
  if (val >= 8) return '#2d6a4e';
  if (val >= 6) return '#5a9a72';
  if (val >= 4) return '#9a8a5a';
  return '#c07060';
};
const moodLabel = (val: number) => {
  if (val >= 8) return 'Great';
  if (val >= 6) return 'Good';
  if (val >= 4) return 'Okay';
  return 'Low';
};

interface DayPoint { day: string; mood: number; stress: number; checkedIn: boolean; }

function MoodLineChart({ data }: { data: DayPoint[] }) {
  const max = 10;
  const w = 100 / Math.max(1, data.length - 1);
  const points = data.map((d, i) => {
    const x = i * w;
    const y = 100 - (d.mood / max) * 100;
    return `${x},${y}`;
  }).join(' ');
  const area = `0,100 ${points} 100,100`;

  return (
    <div className="w-full" style={{ height: 120 }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full block">
        <defs>
          <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={FOREST_DEEP} stopOpacity="0.18" />
            <stop offset="100%" stopColor={FOREST_DEEP} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {data.length > 1 && (
          <>
            <polygon points={area} fill="url(#moodGrad)" />
            <polyline
              points={points}
              fill="none"
              stroke={FOREST_DEEP}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {data.map((d, i) => {
          const x = i * w;
          const y = 100 - (d.mood / max) * 100;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="2.5"
              fill="#fff"
              stroke={FOREST_DEEP}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
      <div className="flex justify-between mt-2">
        {data.map((d, i) => (
          <span key={i} className="text-[10px] font-medium" style={{ color: MUTED }}>{d.day}</span>
        ))}
      </div>
    </div>
  );
}

function MonthBarChart({ data }: { data: { day: string; mood: number }[] }) {
  const max = 10;
  return (
    <div className="flex items-end gap-[2px] w-full" style={{ height: 120 }}>
      {data.map((d, i) => {
        const h = (d.mood / max) * 100;
        return (
          <div key={i} className="flex-1 flex flex-col justify-end" style={{ height: '100%' }}>
            <div
              className="rounded-t-sm"
              style={{ height: `${h}%`, background: moodColor(d.mood), opacity: 0.85 }}
              title={`Day ${d.day}: ${d.mood}/10`}
            />
          </div>
        );
      })}
    </div>
  );
}

export default function Growth() {
  usePageMeta({ title: 'Progress', description: "How you've been doing. honestly." });
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const days = period === 'week' ? 7 : 30;
  const { data, isLoading } = useGrowthData(days);

  // Build week data anchored to current week (Mon-Sun)
  const weekData: DayPoint[] = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const buckets = Array.from({ length: 7 }, (_, i) => addDays(start, i));
    return buckets.map((date) => {
      const dayChecks = (data?.moodChartData || []).filter((c: any) => {
        // moodChartData has { date: 'MMM d' }. we can't match by Date. Instead use raw via reverse: skip and produce 0 if not present.
        return false;
      });
      // Fallback: use last N checkins by index
      return {
        day: format(date, 'EEE')[0] + format(date, 'EEE').slice(1, 3),
        mood: 0,
        stress: 0,
        checkedIn: false,
      };
    });
  }, [data]);

  // Better: derive week stats from check_ins via moodChartData (chronological)
  const recentWeek = useMemo(() => {
    const points = (data?.moodChartData || []).slice(-7);
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const map = new Map<string, { mood: number; stress: number }>();
    points.forEach((p: any, idx: number) => {
      // We don't have raw date; assume points map onto last 7 days starting from oldest
      const offset = 7 - points.length + idx;
      const d = format(addDays(start, offset), 'yyyy-MM-dd');
      map.set(d, { mood: p.mood, stress: p.stress });
    });
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      const k = format(d, 'yyyy-MM-dd');
      const v = map.get(k);
      return {
        day: format(d, 'EEE'),
        mood: v?.mood ?? 0,
        stress: v?.stress ?? 0,
        checkedIn: !!v,
      };
    });
  }, [data]);

  const monthData = useMemo(() => {
    const points = (data?.moodChartData || []).slice(-30);
    return points.map((p: any, i: number) => ({ day: String(i + 1), mood: p.mood }));
  }, [data]);

  const filledWeek = recentWeek.filter((d) => d.checkedIn);
  const avgMood = filledWeek.length
    ? (filledWeek.reduce((s, d) => s + d.mood, 0) / filledWeek.length).toFixed(1)
    : '.';
  const avgStress = filledWeek.length
    ? (filledWeek.reduce((s, d) => s + d.stress, 0) / filledWeek.length).toFixed(1)
    : '.';
  const checkins = filledWeek.length;
  const streak = data?.currentStreak ?? 0;
  const bestDay = filledWeek.length
    ? filledWeek.reduce((a, b) => (a.mood > b.mood ? a : b))
    : null;
  const hardDay = filledWeek.length
    ? filledWeek.reduce((a, b) => (a.mood < b.mood ? a : b))
    : null;

  const themes = (data?.tagBreakdown || []).slice(0, 6).map((t: any, i: number) => ({
    label: formatFeelingTag(t.tag),
    count: t.count,
    color: ['#7ec8a4', '#a4b8c4', '#c4a4b8', '#c4b8a4', '#a4c4b0', '#b8a4c4'][i % 6],
  }));
  const maxTheme = Math.max(1, ...themes.map((t: any) => t.count));

  const summary = filledWeek.length === 0
    ? "No check ins yet this week. When you're ready, a single tap counts."
    : `You showed up ${checkins} ${checkins === 1 ? 'time' : 'times'} this week and mood averaged ${avgMood}. keep noticing what helps.`;

  return (
    <div className="min-h-screen pb-28 md:pb-0" style={{ background: BG, color: INK, fontFamily: "'Outfit', sans-serif" }}>
      <header className="sticky top-0 z-10 backdrop-blur-sm border-b px-4 py-3 flex items-center gap-3" style={{ background: 'rgba(250,248,243,0.92)', borderColor: '#ece9e0' }}>
        <SmartBackButton label="" size="icon" ariaLabel="Back" />
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>Progress</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="max-w-3xl mx-auto lg:mx-0 space-y-6">
        <NextSessionPill className="w-full" />

        {/* Title */}
        <div>
          <h2 className="text-[26px] font-semibold leading-tight" style={{ color: INK, letterSpacing: '-0.02em' }}>
            Progress
          </h2>
          <p className="text-[14px] mt-1" style={{ color: INK_SOFT }}>
            How you've been doing. honestly.
          </p>
        </div>

        {/* Period toggle */}
        <div className="flex gap-2">
          {(['week', 'month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="px-4 py-1.5 rounded-full text-[13px] font-medium capitalize transition-all"
              style={{
                background: period === p ? FOREST_DEEP : '#fff',
                color: period === p ? '#fff' : INK_SOFT,
                border: `1px solid ${period === p ? FOREST_DEEP : '#e8e3d8'}`,
              }}
            >
              This {p}
            </button>
          ))}
        </div>

        {/* Weekly summary */}
        <div className="rounded-2xl p-5" style={{ background: CREAM, border: '1px solid #ece9e0' }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: MUTED }}>
            {period === 'week' ? 'Weekly summary' : 'Monthly summary'}
          </p>
          <p className="text-[15px] leading-relaxed italic" style={{ color: INK, fontFamily: "'Cormorant Garamond', serif" }}>
            "{summary}"
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Avg mood', value: avgMood, sub: avgMood === '.' ? '.' : `out of 10 · ${moodLabel(parseFloat(avgMood))}`, color: avgMood === '.' ? INK_SOFT : moodColor(parseFloat(avgMood)) },
            { label: 'Avg stress', value: avgStress, sub: 'out of 10', color: avgStress === '.' ? INK_SOFT : (parseFloat(avgStress) > 6 ? '#c07060' : '#9a8a5a') },
            { label: 'Check-ins', value: checkins, sub: 'this week', color: FOREST_DEEP },
            { label: 'Day streak', value: streak, sub: 'in a row', color: FOREST_DEEP },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl p-4" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
              <p className="text-[11px] uppercase tracking-wider mb-2" style={{ color: MUTED }}>{s.label}</p>
              <p className="text-[26px] font-semibold leading-none" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[11px] mt-1" style={{ color: MUTED }}>{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Mood chart */}
        <div className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[13px] font-medium" style={{ color: INK }}>Mood</p>
            <p className="text-[11px]" style={{ color: MUTED }}>Scale 1–10</p>
          </div>
          <p className="text-[11.5px] leading-snug mb-3" style={{ color: INK_SOFT }}>
            Your daily mood from each check-in. Higher points mean a lighter day, lower points a harder one.
          </p>
          {isLoading ? (
            <div className="h-32 animate-pulse rounded-lg" style={{ background: '#f0ece3' }} />
          ) : period === 'week' ? (
            <MoodLineChart data={recentWeek} />
          ) : monthData.length > 0 ? (
            <MonthBarChart data={monthData} />
          ) : (
            <p className="text-center py-8 text-[13px]" style={{ color: MUTED }}>No mood data yet.</p>
          )}
        </div>

        {/* Best + hardest day */}
        {period === 'week' && bestDay && hardDay && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: '#eef6f1', border: '1px solid #c8e0d4' }}>
              <p className="text-[18px] mb-1">🌿</p>
              <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>Best day</p>
              <p className="text-[15px] font-semibold mt-1" style={{ color: FOREST_DEEP }}>{bestDay.day}</p>
              <p className="text-[12px] mt-0.5" style={{ color: INK_SOFT }}>Mood {bestDay.mood}/10</p>
            </div>
            <div className="rounded-2xl p-4" style={{ background: '#faf0ed', border: '1px solid #e8d4c8' }}>
              <p className="text-[18px] mb-1">🌧️</p>
              <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>Hardest day</p>
              <p className="text-[15px] font-semibold mt-1" style={{ color: '#a85540' }}>{hardDay.day}</p>
              <p className="text-[12px] mt-0.5" style={{ color: INK_SOFT }}>Mood {hardDay.mood}/10</p>
            </div>
          </div>
        )}

        {/* Mood vs Stress */}
        {period === 'week' && filledWeek.length > 0 && (
          <div className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
            <p className="text-[13px] font-medium mb-4" style={{ color: INK }}>Mood vs Stress</p>
            <div className="space-y-2">
              {recentWeek.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[11px] w-8 shrink-0" style={{ color: MUTED }}>{d.day}</span>
                  <div className="flex-1 space-y-1">
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: '#f0ece3' }}>
                      <div className="h-full rounded-full" style={{ width: `${(d.mood / 10) * 100}%`, background: FOREST_DEEP }} />
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: '#f0ece3' }}>
                      <div className="h-full rounded-full" style={{ width: `${(d.stress / 10) * 100}%`, background: '#c07060' }} />
                    </div>
                  </div>
                  <span className="text-[10px] w-10 text-right shrink-0" style={{ color: MUTED }}>
                    {d.checkedIn ? `${d.mood}/${d.stress}` : '.'}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded-full" style={{ background: FOREST_DEEP }} />
                <span className="text-[11px]" style={{ color: MUTED }}>Mood</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded-full" style={{ background: '#c07060' }} />
                <span className="text-[11px]" style={{ color: MUTED }}>Stress</span>
              </div>
            </div>
          </div>
        )}

        {/* Themes */}
        {themes.length > 0 && (
          <div className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
            <p className="text-[13px] font-medium mb-1" style={{ color: INK }}>Top themes this week</p>
            <p className="text-[12px] mb-4" style={{ color: INK_SOFT }}>What came up most in your entries.</p>
            <div className="space-y-2.5">
              {themes.map((t: any) => (
                <div key={t.label} className="flex items-center gap-3">
                  <span className="text-[12px] font-medium w-24 shrink-0" style={{ color: '#3a3830' }}>{t.label}</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: '#f0ece3' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${(t.count / maxTheme) * 100}%`, background: t.color }} />
                  </div>
                  <span className="text-[11px] w-8 text-right shrink-0" style={{ color: MUTED }}>{t.count}x</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Check-in streak */}
        <div className="rounded-2xl p-5" style={{ background: CREAM, border: '1px solid #ece9e0' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[13px] font-medium" style={{ color: INK }}>Check-in streak</p>
            <p className="text-[13px] font-semibold" style={{ color: FOREST_DEEP }}>{streak} days</p>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {recentWeek.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-semibold" style={{ color: d.checkedIn ? '#7ec8a4' : MUTED }}>{d.day[0]}</span>
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    background: d.checkedIn ? '#eef6f1' : 'transparent',
                    border: `1px solid ${d.checkedIn ? '#c8e0d4' : '#e4dfd6'}`,
                  }}
                >
                  {d.checkedIn && (
                    <svg width="10" height="10" viewBox="0 0 7 7" fill="none">
                      <path d="M1 3.5l1.5 1.5L6 1.5" stroke="#7ec8a4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[12px] italic mt-4 text-center" style={{ color: INK_SOFT }}>
            Small consistent acts add up. Keep going.
          </p>
        </div>

        {/* Phase 3: Wellbeing dimensions */}
        <WellbeingDimensionsSection />

        {/* Phase 4: Thera's weekly discoveries + personal growth timeline */}
        <WeeklyDiscoveriesCard />
        <MentalTwinTrends />
        <div className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
          <p className="text-[13px] font-medium" style={{ color: INK }}>Your growth timeline</p>
          <p className="text-[11.5px] leading-snug mt-1 mb-4" style={{ color: INK_SOFT }}>
            A running record of the milestones Theralink has noticed — check-ins, reflections, streaks, and moments you marked as meaningful.
          </p>
          <GrowthTimeline days={60} />
        </div>
        </div>
      </main>
      <MobileBottomNav />
    </div>
  );
}
