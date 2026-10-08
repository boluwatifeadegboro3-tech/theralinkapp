import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Navigate } from 'react-router-dom';
import { parseISO } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChevronDown } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { TimeframeTabs } from '@/components/progress/wellbeing/TimeframeTabs';
import { bandFor10, bandLabel, bandStyle } from '@/lib/wellbeingBands';
import {
  useWellbeingAreas,
  timeframeMeta,
  directionLabel,
  directionStyle,
  areaMeta,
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
  const { t } = useTranslation('dashboard');
  const { key } = useParams<{ key: string }>();
  const areaKey = (key ?? '') as AreaKey;
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const { data, isLoading } = useWellbeingAreas(timeframe);
  const [howOpen, setHowOpen] = useState(false);
  const meta = VALID.includes(areaKey) ? areaMeta(t, areaKey) : null;

  usePageMeta({
    title: `${meta?.label ?? t('progress.areaDetail.wellbeingFallback')} | Theralink`,
    description: meta?.meaning ?? t('progress.areaDetail.metaDescriptionFallback'),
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
      <PageHeader title={meta?.label} />

      <DesktopShell><main className="w-full max-w-2xl mx-auto lg:mx-0 px-4 py-6 space-y-5">
        <p className="text-[13.5px] leading-snug" style={{ color: INK_SOFT }}>{meta?.meaning}</p>

        <TimeframeTabs value={timeframe} onChange={setTimeframe} />

        {isLoading || !area ? (
          <div className="h-56 rounded-2xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
        ) : (
          <>
            <div className="rounded-2xl p-5" style={directionStyle(area.direction)}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ opacity: 0.75 }}>
                {t('progress.areaDetail.rightNow')}
              </p>
              <p className="text-[22px] font-semibold leading-tight mt-1">{directionLabel(t, area.direction)}</p>
              <p className="text-[13.5px] mt-1.5" style={{ opacity: 0.9 }}>{area.changeText}</p>
            </div>

            <div className="rounded-2xl p-5" style={CARD}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    {t('progress.areaDetail.trend')}
                  </p>
                  <p className="text-[11px] mt-0.5" style={{ color: MUTED }}>{t('progress.areaDetail.higherIsBetter')}</p>
                </div>
                <div className="text-right">
                  <p className="text-[22px] font-semibold leading-none" style={{ color: INK }}>
                    {area.current ?? '—'}
                    <span className="text-[13px] font-normal" style={{ color: MUTED }}> {t('progress.areaDetail.avg')}</span>
                  </p>
                  {area.current != null && (
                    <span className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={bandStyle(bandFor10(area.current))}>
                      {bandLabel(t, bandFor10(area.current))}
                    </span>
                  )}
                </div>
              </div>

              {recorded < 2 ? (
                <p className="text-[13px] py-6 leading-relaxed" style={{ color: INK_SOFT }}>
                  {t('progress.areaDetail.needTwoOrMore')}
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
                      <CartesianGrid stroke="var(--neutral-skeleton)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} minTickGap={28} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} width={34} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: '1px solid var(--neutral-divider)', fontSize: 12, color: INK }}
                        formatter={(v: any) => [v == null ? t('progress.areaDetail.noCheckInRecorded') : v, meta?.label ?? '']}
                      />
                      <Area type="monotone" dataKey="value" stroke={FOREST} strokeWidth={2} fill="url(#area-fill)" connectNulls={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              <p className="text-[12px] mt-2" style={{ color: MUTED }}>
                {t('progress.areaDetail.daysRecorded', { count: recorded, total: area.points.length })}
              </p>
            </div>

            <div className="rounded-2xl p-5" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                {t('progress.areaDetail.whatChanged')}
              </p>
              <div className="mt-2 space-y-1.5 text-[13.5px]" style={{ color: INK }}>
                <p>{t('progress.areaDetail.nowLine', { value: area.current ?? t('progress.areaDetail.notEnoughData'), label: tf.label })}</p>
                <p>{t('progress.areaDetail.beforeLine', { value: area.previous ?? t('progress.areaDetail.noRecord'), label: tf.previousLabel })}</p>
                <p style={{ color: INK_SOFT }}>{area.changeText}</p>
              </div>
            </div>

            <div className="rounded-2xl p-5" style={CARD}>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                {t('progress.areaDetail.yourDays')}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  [t('progress.areaDetail.betterDays'), area.betterDays, 'var(--positive-bg)'],
                  [t('progress.areaDetail.inBetween'), area.middleDays, 'hsl(var(--cream))'],
                  [t('progress.areaDetail.difficultDays'), area.difficultDays, 'var(--negative-bg)'],
                ].map(([label, value, bg]) => (
                  <div key={label as string} className="rounded-xl py-3" style={{ background: bg as string, border: '1px solid var(--neutral-divider)' }}>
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
                <span className="text-[13.5px] font-semibold" style={{ color: INK }}>{t('progress.areaDetail.howWeCalculated')}</span>
                <ChevronDown className="h-4 w-4 transition-transform" style={{ color: MUTED, transform: howOpen ? 'rotate(180deg)' : 'none' }} />
              </button>
              {howOpen && (
                <div className="px-4 pb-4 text-[13px] leading-relaxed space-y-2 border-t" style={{ borderColor: 'var(--neutral-divider)', color: INK_SOFT }}>
                  <p className="pt-3">{meta?.source}</p>
                  <p>{t('progress.areaDetail.scaleExplainer')}</p>
                  <p>{t('progress.areaDetail.directionExplainer', { label: tf.label, previousLabel: tf.previousLabel })}</p>
                  <p>{t('progress.areaDetail.dayScoreExplainer')}</p>
                  <p>{t('wellbeingBand.legend10')}</p>
                </div>
              )}
            </div>
          </>
        )}
      </main></DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
