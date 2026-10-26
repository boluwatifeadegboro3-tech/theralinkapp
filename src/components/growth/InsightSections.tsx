import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { isGenericLabel, type RealLifeItem } from '@/hooks/useRealLifeInsights';
import type { PatternItem, ChangeItem, HelpItem, CarryingTrendItem } from '@/hooks/useProgressStory';

/**
 * Minimal Progress insight sections. Each row is one title and one plain
 * sentence; quotes, "you may not have noticed" and dates sit behind a tap.
 * Everything shown comes from the person's own entries — nothing is invented.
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
    .filter((i) => !isGenericLabel(i.label))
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
  const hasDetail = Boolean(row.quote || row.noticed || (row.dates && row.dates.length));
  return (
    <li className="py-4">
      <button
        type="button"
        onClick={() => hasDetail && setOpen((v) => !v)}
        className="flex w-full items-start gap-3 text-left"
        aria-expanded={hasDetail ? open : undefined}
      >
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-foreground first-letter:uppercase">{row.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{row.sentence}</p>
        </div>
        {hasDetail && (
          <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        )}
      </button>
      {open && (
        <div className="mt-3 space-y-2 border-l-2 border-primary/25 pl-3 text-sm leading-6">
          {row.noticed && <p className="text-foreground/85">{row.noticed}</p>}
          {row.quote && <p className="italic text-muted-foreground">&ldquo;{row.quote}&rdquo;</p>}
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
  if (!rows.length) return <p className="py-4 text-sm leading-6 text-muted-foreground">{empty}</p>;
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

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-2xl text-foreground">{children}</h2>;
}

type Tab = 'patterns' | 'goingWell' | 'changing';

export function KeepsShowingUp({
  real, patterns, goingWell, changes, carrying,
}: {
  real?: { patterns?: RealLifeItem[]; goingWell?: RealLifeItem[]; changing?: RealLifeItem[] };
  patterns: PatternItem[];
  goingWell: PatternItem[];
  changes: ChangeItem[];
  carrying: CarryingTrendItem[];
}) {
  const { t } = useTranslation('dashboard');
  const [tab, setTab] = useState<Tab>('patterns');

  const rows: Record<Tab, Row[]> = {
    patterns: dedupe([...fromReal(real?.patterns), ...fromPatterns(patterns)]),
    goingWell: dedupe([...fromReal(real?.goingWell), ...fromPatterns(goingWell)]),
    changing: dedupe([
      ...fromReal(real?.changing),
      ...carrying.filter((c) => c.trend && c.trend !== 'flat').map((c) => ({ key: `c-${c.id}`, label: c.label, sentence: c.sentence })),
      ...changes.filter((c) => c.direction !== 'flat').map((c) => ({ key: `x-${c.key}`, label: c.label, sentence: c.sentence })),
    ]),
  };
  const empty: Record<Tab, string> = {
    patterns: t('growthPage.learning.patterns'),
    goingWell: t('growthPage.learning.goingWell'),
    changing: t('growthPage.learning.changingEmpty'),
  };
  const tabs: Array<[Tab, string]> = [
    ['patterns', t('growthPage.tabs.patterns')],
    ['goingWell', t('growthPage.tabs.goingWell')],
    ['changing', t('growthPage.tabs.changing')],
  ];

  return (
    <section>
      <SectionTitle>{t('growthPage.sections.combinedPatternsTitle')}</SectionTitle>
      <div className="mt-3 flex gap-5 border-b border-border" role="tablist">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 pb-2 text-sm ${tab === key ? 'border-primary font-medium text-foreground' : 'border-transparent text-muted-foreground'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <RowList key={tab} rows={rows[tab]} empty={empty[tab]} />
    </section>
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
    <section>
      <SectionTitle>{t('growthPage.sections.helpsTitle')}</SectionTitle>
      <div className="mt-3 border-t border-border">
        <RowList rows={rows} empty={t('growthPage.learning.helps')} />
      </div>
      {exploring.length > 0 && (
        <div className="mt-3">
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
