import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Repeat, CheckCircle2, TrendingUp } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { CardHeader } from '@/components/growth/CardHeader';
import { format } from '@/lib/dateFormat';
import { isGenericLabel, type RealLifeItem } from '@/hooks/useRealLifeInsights';
import type { PatternItem, ChangeItem, HelpItem, CarryingTrendItem, HabitImpactItem } from '@/hooks/useProgressStory';

/**
 * Patterns / Going well / What's changing / What helps — each its own
 * card, matching the chrome every other section on the Progress page
 * already uses, instead of three categories packed into one tabbed box.
 * Content is filtered to what the person actually named: a concern, their
 * own carrying tag, a Thera-chat/journal memory fact, or the richer
 * evidence-based real-life insights — generic single-tap mood/feeling tags
 * and bare numeric score trends are left out, since those aren't something
 * anyone "said."
 */

interface Row {
  key: string;
  label: string;
  sentence: string;
  count?: number;
  quote?: string;
  noticed?: string;
  dates?: string[];
  href?: string | null;
  actionLabel?: string;
}

const VISIBLE = 3;

const fromReal = (items: RealLifeItem[] | undefined): Row[] =>
  (items ?? [])
    .filter((i) => !isGenericLabel(i.label))
    .map((i) => ({ key: `r-${i.label}`, label: i.label, sentence: i.sentence, count: i.mentions, quote: i.quote, noticed: i.noticed, dates: i.dates }));

const fromPatterns = (items: PatternItem[]): Row[] =>
  items
    .filter((i) => i.specific && !isGenericLabel(i.label))
    .map((i) => ({ key: `p-${i.label}`, label: i.label, sentence: i.why, count: i.count, dates: i.occurredOn.map((o) => o.date) }));

function dedupe(rows: Row[]): Row[] {
  const seen = new Set<string>();
  return rows.filter((r) => {
    const k = r.label.trim().toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function InsightRow({ row }: { row: Row }) {
  const [open, setOpen] = useState(false);
  const hasDetail = Boolean(row.noticed || (row.dates && row.dates.length));
  return (
    <li className="py-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-foreground first-letter:uppercase">{row.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{row.sentence}</p>
          {/* The person's own words, when we have them — shown up front
              rather than hidden behind a tap, since this is the clearest
              evidence this item actually came from what they said. */}
          {row.quote && <p className="mt-1.5 border-l-2 border-primary/25 pl-2.5 text-xs italic leading-5 text-muted-foreground">&ldquo;{row.quote}&rdquo;</p>}
        </div>
        {hasDetail && (
          <button type="button" onClick={() => setOpen((v) => !v)} className="mt-0.5 shrink-0 p-0.5" aria-expanded={open} aria-label="Show more">
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {open && hasDetail && (
        <div className="mt-3 space-y-2 border-l-2 border-primary/25 pl-3 text-sm leading-6">
          {row.noticed && <p className="text-foreground/85">{row.noticed}</p>}
          {row.dates && row.dates.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {row.count ? `${row.count}× · ` : ''}
              {row.dates.slice(0, 4).map((d) => format(new Date(d), 'd MMM')).join(', ')}
            </p>
          )}
        </div>
      )}
      {row.href && (
        <Link to={row.href} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">
          {row.actionLabel}
        </Link>
      )}
    </li>
  );
}

function RowList({ rows, empty }: { rows: Row[]; empty: string }) {
  const { t } = useTranslation('dashboard');
  const [all, setAll] = useState(false);
  if (!rows.length) return <p className="text-sm leading-6 text-muted-foreground">{empty}</p>;
  const shown = all ? rows : rows.slice(0, VISIBLE);
  return (
    <>
      <ul className="divide-y divide-border">{shown.map((r) => <InsightRow key={r.key} row={r} />)}</ul>
      {!all && rows.length > VISIBLE && (
        <button type="button" onClick={() => setAll(true)} className="mt-1 text-xs font-medium text-muted-foreground hover:text-foreground">
          {t('growthPage.showMore', { count: rows.length - VISIBLE, defaultValue: 'Show {{count}} more' })}
        </button>
      )}
    </>
  );
}

export function KeepsShowingUp({
  real, patterns, goingWell, changes, carrying, habitImpacts,
}: {
  real?: { patterns?: RealLifeItem[]; goingWell?: RealLifeItem[]; changing?: RealLifeItem[] };
  patterns: PatternItem[];
  goingWell: PatternItem[];
  changes: ChangeItem[];
  carrying: CarryingTrendItem[];
  habitImpacts?: HabitImpactItem[];
}) {
  const { t } = useTranslation('dashboard');

  const patternRows = dedupe([...fromReal(real?.patterns), ...fromPatterns(patterns)]);
  const goingWellRows = dedupe([...fromReal(real?.goingWell), ...fromPatterns(goingWell)]);
  const changingRows = dedupe([
    ...fromReal(real?.changing),
    ...carrying.filter((c) => c.trend && c.trend !== 'flat').map((c) => ({ key: `c-${c.id}`, label: c.label, sentence: c.sentence })),
    ...(habitImpacts ?? []).map((h) => ({ key: `h-${h.id}`, label: h.label, sentence: h.sentence })),
    // Numeric mood/stress/sleep/energy trend deltas are already covered by
    // the score card above; only the named-topic shifts belong here.
    ...changes.filter((c) => c.direction !== 'flat' && c.specific).map((c) => ({ key: `x-${c.key}`, label: c.label, sentence: c.sentence })),
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <CardHeader title={t('growthPage.sections.patternsTitle')} subtitle={t('growthPage.sections.patternsSubtitle')} icon={Repeat} />
        <div className="mt-4">
          <RowList rows={patternRows} empty={t('growthPage.learning.patterns')} />
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <CardHeader title={t('growthPage.sections.goingWellTitle')} subtitle={t('growthPage.sections.goingWellSubtitle')} icon={CheckCircle2} />
        <div className="mt-4">
          <RowList rows={goingWellRows} empty={t('growthPage.learning.goingWell')} />
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <CardHeader title={t('growthPage.sections.changesTitle')} subtitle={t('growthPage.sections.changesSubtitle')} icon={TrendingUp} />
        <div className="mt-4">
          <RowList rows={changingRows} empty={t('growthPage.learning.changingEmpty')} />
        </div>
      </section>
    </div>
  );
}

export function WhatHelps({ real, helps }: { real?: RealLifeItem[]; helps: HelpItem[] }) {
  const { t } = useTranslation('dashboard');
  const proven = helps.filter((h) => h.status === 'helped before');
  const rows = dedupe([
    ...fromReal(real),
    ...proven.map((h) => ({ key: `h-${h.label}`, label: h.label, sentence: h.sentence, href: h.href, actionLabel: t('growthPage.doItNow') })),
  ]);
  const exploring = helps.filter((h) => h.status !== 'helped before');
  const [showExploring, setShowExploring] = useState(false);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader title={t('growthPage.sections.helpsTitle')} subtitle={t('growthPage.sections.helpsSubtitle')} icon={TheralinkMark} />
      <div className="mt-4">
        <RowList rows={rows} empty={t('growthPage.learning.helps')} />
      </div>
      {exploring.length > 0 && (
        <div className="mt-3 border-t border-border pt-3">
          <button type="button" onClick={() => setShowExploring((v) => !v)} className="text-xs font-medium text-muted-foreground hover:text-foreground">
            {t('growthPage.helpsGroups.exploring')} ({exploring.length})
          </button>
          {showExploring && (
            <ul className="mt-2 divide-y divide-border">
              {exploring.map((h) => (
                <li key={h.label} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-foreground">{h.label}</p>
                    <p className="text-xs text-muted-foreground">{h.sentence}</p>
                  </div>
                  {h.href && <Link to={h.href} className="shrink-0 text-xs font-semibold text-primary">{t('growthPage.tryIt')}</Link>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
