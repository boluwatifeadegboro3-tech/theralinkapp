import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Navigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChevronDown } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { TimeframeTabs } from '@/components/progress/wellbeing/TimeframeTabs';
import {
  useWellbeingAreas,
  timeframeMeta,
  directionLabel,
  directionStyle,
  AREA_META,
  type AreaKey,
  type Timeframe,
} from '@/hooks/useWellbeingAreas';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };
const FOREST = 'hsl(var(--forest))';

const VALID: AreaKey[] = ['overall', 'mood', 'stress', 'energy', 'sleep', 'emotional'];

export default function WellbeingAreaDetail() {
  // Note: this drill-down page is not yet part of the i18n pass (still
  // hardcoded English below) — only using `t` here to satisfy the shared
  // directionLabel()/timeframeMeta() signatures, which now require it.
  const { t } = useTranslation('dashboard');
  const { key } = useParams<{ key: string }>();
  const areaKey = (key ?? '') as AreaKey;
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const { data, isLoading } = useWellbeingAreas(timeframe);
  const [howOpen, setHowOpen] = useState(false);
  const meta = VALID.includes(areaKey) ? AREA_META[areaKey] : null;

  usePageMeta({
    title: `${meta?.label ?? 'Wellbeing'} | Theralink`,
    description: meta?.meaning ?? 'How this part of your wellbeing is changing.',
  });

  if (!VALID.includes(areaKey)) return <Navigate to="/progress" replace />;

  const area = data?.byKey[areaKey];
  const tf = timeframeMeta(t, timeframe);
  const chartPoints = (area?.points ?? []).map((p) => ({
    label: format(parseISO(p.date), 'd MMM'),
    value: p.value,
  }));
  const recorded = chartPoints.filter((p) => p.value != null).length;

  return (
    <div className="min-h-screen pb-28 md:pb-0" style={{ background: BG, color: INK, fontFamily: "'Outfit', sans-serif" }}>
      <header
        className="sticky top-0 z-10 backdrop-blur-sm border-b px-4 py-3 flex items-center gap-3"
        style={{ background: 'rgba(250,248,243,0.92)', borderColor: '#ece9e0' }}
      >
        <SmartBackButton label="" size="icon" ariaLabel="Back" />
        <h1 className="font-semibold text-lg flex-1">{meta?.label}</h1>
      </header>

      <main className="w-full max-w-2xl mx-auto px-4 py-6 space-y-5">
        <p className="text-[13.5px] leading-snug" style={{ color: INK_SOFT }}>{meta?.meaning}</p>

        <TimeframeTabs value={timeframe} onChange={setTimeframe} />

        {isLoading || !area ? (
          <div className="h-56 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
        ) : (
          <>
            <div className="rounded-2xl p-5" style={directionStyle(area.direction)}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ opacity: 0.75 }}>
                Right now
              </p>
              <p className="text-[22px] font-semibold leading-tight mt-1">{directionLabel(t, area.direction)}</p>
              <p className="text-[13.5px] mt-1.5" style={{ opacity: 0.9 }}>{area.changeText}</p>
            </div>

            <div className="rounded-2xl p-5" style={CARD}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    Trend
                  </p>
                  <p className="text-[11px] mt-0.5" style={{ color: MUTED }}>Higher is always better</p>
                </div>
                <p className="text-[22px] font-semibold leading-none" style={{ color: INK }}>
                  {area.current ?? '—'}
                  <span className="text-[13px] font-normal" style={{ color: MUTED }}> avg</span>
                </p>
              </div>

              {recorded < 2 ? (
                <p className="text-[13px] py-6 leading-relaxed" style={{ color: INK_SOFT }}>
                  Two or more check-ins in this period will draw the line here.
                </p>
              ) : (
                <div className="mt-3 h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartPoints} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
                      <defs>
                        <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={FOREST} stopOpacity={0.26} />
                          <stop offset="100%" stopColor={FOREST} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#f0ece3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} minTickGap={28} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} width={34} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: '1px solid #ece9e0', fontSize: 12, color: INK }}
                        formatter={(v: any) => [v == null ? 'No check-in recorded' : v, meta?.label ?? '']}
                      />
                      <Area type="monotone" dataKey="value" stroke={FOREST} strokeWidth={2} fill="url(#area-fill)" connectNulls={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              <p className="text-[12px] mt-2" style={{ color: MUTED }}>
                {recorded} day{recorded === 1 ? '' : 's'} recorded out of {area.points.length}. Gaps mean
                "No check-in recorded", not zero.
              </p>
            </div>

            <div className="rounded-2xl p-5" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                What changed
              </p>
              <div className="mt-2 space-y-1.5 text-[13.5px]" style={{ color: INK }}>
                <p>Now: <strong>{area.current ?? 'not enough data'}</strong> average over the last {tf.label}.</p>
                <p>Before: <strong>{area.previous ?? 'no record'}</strong> across {tf.previousLabel}.</p>
                <p style={{ color: INK_SOFT }}>{area.changeText}</p>
              </div>
            </div>

            <div className="rounded-2xl p-5" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                Your days
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ['Better days', area.betterDays, '#eef6f1'],
                  ['In between', area.middleDays, 'hsl(var(--cream))'],
                  ['Difficult days', area.difficultDays, '#fbf3f0'],
                ].map(([label, value, bg]) => (
                  <div key={label as string} className="rounded-xl py-3" style={{ background: bg as string, border: '1px solid #ece9e0' }}>
                    <p className="text-[20px] font-semibold" style={{ color: INK }}>{value as number}</p>
                    <p className="text-[11.5px] mt-0.5" style={{ color: INK_SOFT }}>{label as string}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden" style={CARD}>
              <button
                type="button"
                onClick={() => setHowOpen((o) => !o)}
                aria-expanded={howOpen}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <span className="text-[13.5px] font-semibold" style={{ color: INK }}>How we calculated this</span>
                <ChevronDown className="h-4 w-4 transition-transform" style={{ color: MUTED, transform: howOpen ? 'rotate(180deg)' : 'none' }} />
              </button>
              {howOpen && (
                <div className="px-4 pb-4 text-[13px] leading-relaxed space-y-2 border-t" style={{ borderColor: '#ece9e0', color: INK_SOFT }}>
                  <p className="pt-3">{meta?.source}</p>
                  <p>
                    Everything is placed on a 0-10 scale where higher is better, so stress is flipped and the 1-5
                    answers are doubled. Several check-ins on the same day are averaged into one point.
                  </p>
                  <p>
                    The direction compares the last {tf.label} with {tf.previousLabel}. A change of half a point or
                    more counts as movement; anything smaller is treated as stable. Fewer than three recorded days
                    shows "Still learning" rather than a guess.
                  </p>
                  <p>Better days score 7 or above, difficult days score below 4.</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <MobileBottomNav />
    </div>
  );
}
