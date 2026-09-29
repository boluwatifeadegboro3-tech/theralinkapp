import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  usePersonalInsights,
  confidenceLabel,
  groupMeta,
  GROUP_ORDER,
  type Insight,
} from '@/hooks/usePersonalInsights';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

function InsightCard({ insight }: { insight: Insight }) {
  const { t } = useTranslation('dashboard');
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl p-4" style={CARD}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[14.5px] font-semibold leading-snug" style={{ color: INK }}>
          {insight.title}
        </p>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
          style={{ background: '#f2efe8', color: INK_SOFT }}
        >
          {confidenceLabel(t, insight.confidence)}
        </span>
      </div>
      <p className="text-[13.5px] leading-relaxed mt-1.5" style={{ color: INK_SOFT }}>
        {insight.body}
      </p>
      <p className="text-[12px] mt-2" style={{ color: MUTED }}>
        {t('insightsPage.basedOn', { count: insight.basedOn })}
      </p>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-2 flex items-center gap-1 text-[12.5px] font-medium"
        style={{ color: 'var(--positive-fg)' }}
      >
        {t('insightsPage.howWeKnow')}
        <ChevronDown
          className="h-3.5 w-3.5 transition-transform"
          style={{ transform: open ? 'rotate(180deg)' : 'none' }}
        />
      </button>
      {open && (
        <p className="text-[12.5px] leading-relaxed mt-1.5" style={{ color: INK_SOFT }}>
          {insight.evidence}
        </p>
      )}
    </div>
  );
}

/**
 * Phase 5 — Insights. Patterns only, never scores: Progress answers
 * "how am I changing", this page answers "what can I see".
 */
export default function Insights() {
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: t('insightsPage.pageTitle'),
    description: t('insightsPage.pageDescription'),
  });

  const { data, isLoading } = usePersonalInsights();
  const groups = groupMeta(t);

  return (
    <div
      className="min-h-screen pb-28 md:pb-0"
      style={{ background: BG, color: INK, fontFamily: "'Outfit', sans-serif" }}
    >
      <PageHeader title={t('insightsPage.heading')} />

      <DesktopShell><main className="w-full px-4 py-6">
        <div className="w-full max-w-2xl mx-auto lg:mx-0 space-y-5">
          <div className="rounded-2xl p-5" style={CARD}>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: 'var(--positive-fg)' }} />
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                {t('insightsPage.whatWeCanSee')}
              </p>
            </div>
            <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
              {t('insightsPage.intro')}
            </p>
          </div>

          <PrivacyNote />

          {isLoading || !data ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ background: 'var(--neutral-skeleton)' }} />
              ))}
            </div>
          ) : data.stage === 'none' ? (
            <div className="rounded-2xl p-6 text-center" style={CARD}>
              <p className="text-[15px] font-semibold" style={{ color: INK }}>
                {t('insightsPage.notEnoughYet')}
              </p>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
                {t('insightsPage.notEnoughDescription', { count: data.checkInCount })}
              </p>
              <Link
                to="/check-in"
                className="inline-block mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
                style={{ background: 'var(--positive-fg)', color: '#fff' }}
              >
                {t('insightsPage.checkInNow')}
              </Link>
            </div>
          ) : data.insights.length === 0 ? (
            <div className="rounded-2xl p-6" style={CARD}>
              <p className="text-[15px] font-semibold" style={{ color: INK }}>{t('insightsPage.nothingNewTitle')}</p>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
                {t('insightsPage.nothingNewDescription')}
              </p>
            </div>
          ) : (
            <>
              {data.stage === 'simple' && (
                <p className="text-[12.5px]" style={{ color: MUTED }}>
                  {t('insightsPage.earlyDays')}
                </p>
              )}
              {GROUP_ORDER.map((group) => {
                const items = data.insights.filter((i) => i.group === group);
                if (!items.length) return null;
                return (
                  <section key={group} className="space-y-3">
                    <div>
                      <h2 className="text-[15px] font-semibold" style={{ color: INK }}>
                        {groups[group].label}
                      </h2>
                      <p className="text-[12.5px]" style={{ color: MUTED }}>
                        {groups[group].blurb}
                      </p>
                    </div>
                    {items.map((i) => (
                      <InsightCard key={i.id} insight={i} />
                    ))}
                  </section>
                );
              })}
              <Link
                to="/progress"
                className="block rounded-2xl p-4 text-center text-[13.5px] font-medium"
                style={{ ...CARD, color: 'var(--positive-fg)' }}
              >
                {t('insightsPage.seeChanges')}
              </Link>
            </>
          )}
        </div>
      </main></DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
