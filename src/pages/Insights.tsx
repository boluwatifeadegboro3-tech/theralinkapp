import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Sparkles } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  usePersonalInsights,
  confidenceLabel,
  GROUP_META,
  GROUP_ORDER,
  type Insight,
} from '@/hooks/usePersonalInsights';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

function InsightCard({ insight }: { insight: Insight }) {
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
          {confidenceLabel(insight.confidence)}
        </span>
      </div>
      <p className="text-[13.5px] leading-relaxed mt-1.5" style={{ color: INK_SOFT }}>
        {insight.body}
      </p>
      <p className="text-[12px] mt-2" style={{ color: MUTED }}>
        Based on {insight.basedOn} check-in{insight.basedOn === 1 ? '' : 's'}
      </p>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-2 flex items-center gap-1 text-[12.5px] font-medium"
        style={{ color: '#2d6a4e' }}
      >
        How we know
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
  usePageMeta({
    title: 'Your Insights | Theralink',
    description: 'Patterns Theralink has noticed in your own check-ins.',
  });

  const { data, isLoading } = usePersonalInsights();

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
        <h1 className="font-semibold text-lg flex-1" style={{ color: INK }}>Your insights</h1>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
        <div className="w-full max-w-2xl mx-auto space-y-5">
          <div className="rounded-2xl p-5" style={CARD}>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: '#2d6a4e' }} />
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                What we can see
              </p>
            </div>
            <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
              Everything here comes from your own check-ins. Nothing is guessed, and we never draw
              medical conclusions — these are patterns, not diagnoses.
            </p>
          </div>

          <PrivacyNote />

          {isLoading || !data ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ background: '#f0ece3' }} />
              ))}
            </div>
          ) : data.stage === 'none' ? (
            <div className="rounded-2xl p-6 text-center" style={CARD}>
              <p className="text-[15px] font-semibold" style={{ color: INK }}>
                Not enough to go on yet
              </p>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
                You have {data.checkInCount} check-in{data.checkInCount === 1 ? '' : 's'} so far. After a
                few more, we can start describing what we see — and after a couple of weeks, real patterns.
              </p>
              <Link
                to="/check-in"
                className="inline-block mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
                style={{ background: '#2d6a4e', color: '#fff' }}
              >
                Check in now
              </Link>
            </div>
          ) : data.insights.length === 0 ? (
            <div className="rounded-2xl p-6" style={CARD}>
              <p className="text-[15px] font-semibold" style={{ color: INK }}>Nothing new to report</p>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: INK_SOFT }}>
                Nothing stood out this time, and that is a fine result. We would rather say nothing than
                make something up.
              </p>
            </div>
          ) : (
            <>
              {data.stage === 'simple' && (
                <p className="text-[12.5px]" style={{ color: MUTED }}>
                  Early days — these are simple descriptions rather than patterns. Patterns start showing
                  after about seven check-ins.
                </p>
              )}
              {GROUP_ORDER.map((group) => {
                const items = data.insights.filter((i) => i.group === group);
                if (!items.length) return null;
                return (
                  <section key={group} className="space-y-3">
                    <div>
                      <h2 className="text-[15px] font-semibold" style={{ color: INK }}>
                        {GROUP_META[group].label}
                      </h2>
                      <p className="text-[12.5px]" style={{ color: MUTED }}>
                        {GROUP_META[group].blurb}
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
                style={{ ...CARD, color: '#2d6a4e' }}
              >
                See how you are changing over time
              </Link>
            </>
          )}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
