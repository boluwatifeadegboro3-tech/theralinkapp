import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, X } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { isGenericLabel, type RealLifeItem, type RealLifeSource } from '@/hooks/useRealLifeInsights';
import type { PatternItem, ChangeItem, HelpItem, CarryingTrendItem, HabitImpactItem } from '@/hooks/useProgressStory';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

/**
 * Patterns / Going well / What's changing / What helps — one card with a
 * four-way segmented tab row, matching the exact pill style the date-range
 * selector above it already uses (same rounded-lg bg-muted track, same
 * active-pill treatment), so picking a category reads the same way picking
 * a time range does. Content is filtered to what the person actually
 * named: a concern, their own carrying tag, a Thera-chat/journal memory
 * fact, or the richer evidence-based real-life insights — generic
 * single-tap mood/feeling tags and bare numeric score trends are left out,
 * since those aren't something anyone "said."
 */

interface Occurrence { date: string; href?: string | null; note?: string; factId?: string }

interface Row {
  key: string;
  label: string;
  sentence: string;
  count?: number;
  quote?: string;
  noticed?: string;
  occurrences?: Occurrence[];
  href?: string | null;
  actionLabel?: string;
  // The memory fact(s) this row's evidence is drawn from, when any — lets
  // "not relevant" durably stop this exact claim from resurfacing (forgetting
  // a fact drops its evidence from the next progress-insights generation).
  // Rows scored from tags/numbers rather than a remembered claim have none,
  // and get no dismiss control, since there'd be nothing to actually forget.
  factIds?: string[];
}

const VISIBLE = 3;

// The only two source types with an existing "view the real entry" page
// today (History.tsx's /journal/entry/:id) — action/moment/memory_fact get
// an unlinked date rather than a dead link.
const hrefForSource = (s?: RealLifeSource): string | null =>
  s && (s.type === 'check_in' || s.type === 'reflection') ? `/journal/entry/${s.id}` : null;

const factIdForSource = (s?: RealLifeSource): string | undefined =>
  s && s.type === 'memory_fact' ? s.id : undefined;

const fromReal = (items: RealLifeItem[] | undefined): Row[] =>
  (items ?? [])
    .filter((i) => !isGenericLabel(i.label))
    .map((i) => {
      const byDate = new Map((i.sources ?? []).map((s) => [s.date, s]));
      const occurrences = i.dates.map((d) => {
        const source = byDate.get(d);
        return { date: d, href: hrefForSource(source), factId: factIdForSource(source) };
      });
      const factIds = [...new Set(occurrences.map((o) => o.factId).filter((id): id is string => !!id))];
      return {
        key: `r-${i.label}`, label: i.label, sentence: i.sentence, count: i.mentions, quote: i.quote, noticed: i.noticed,
        occurrences, factIds: factIds.length ? factIds : undefined,
      };
    });

const fromPatterns = (items: PatternItem[]): Row[] =>
  items
    .filter((i) => i.specific && !isGenericLabel(i.label))
    .map((i) => ({
      key: `p-${i.label}`, label: i.label, sentence: i.why, count: i.count,
      occurrences: i.occurredOn.map((o) => ({ date: o.date, href: o.href, note: o.note })),
    }));

function dedupe(rows: Row[]): Row[] {
  const seen = new Set<string>();
  return rows.filter((r) => {
    const k = r.label.trim().toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// A row of dated occurrence dots, newest first — one segment per mention,
// clickable into the real entry when we have one. Modeled on
// WellbeingGoal.tsx's checkpoint bar (equal-width segments, a date label
// underneath each).
// Every time it came up, with a direct link to the entry where they said it.
function WhereYouSaidIt({ occurrences, count }: { occurrences: Occurrence[]; count?: number }) {
  const shown = occurrences.slice(0, 6);
  return (
    <div className="mt-2">
      <p className="text-xs font-medium text-foreground/80">
        {count && count > 1 ? `You mentioned this ${count} times:` : 'Where you mentioned this:'}
      </p>
      <ul className="mt-1 space-y-1">
        {shown.map((o, i) => {
          const day = format(new Date(`${o.date}T00:00:00`), 'd MMM');
          const note = o.note ? (o.note.length > 90 ? `${o.note.slice(0, 87).trimEnd()}…` : o.note) : '';
          return (
            <li key={`${o.date}-${i}`} className="text-xs leading-5 text-muted-foreground">
              {o.href ? (
                <Link to={o.href} className="font-medium text-primary hover:underline">{day} · see what you wrote</Link>
              ) : (
                <span className="font-medium">{day} · in a moment or chat with Thera</span>
              )}
              {note && <span className="block italic">&ldquo;{note}&rdquo;</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function OccurrenceTimeline({ occurrences, count }: { occurrences: Occurrence[]; count?: number }) {
  const shown = occurrences.slice(0, 4);
  return (
    <div className="space-y-1">
      {count ? <p className="text-xs text-muted-foreground">{count}×</p> : null}
      <div className="flex items-stretch gap-1.5">
        {shown.map((o, i) => {
          const dot = (
            <div className="flex flex-1 flex-col items-center gap-1" title={o.note}>
              <div className={`h-1.5 w-full rounded-full ${o.href ? 'bg-primary/60' : 'bg-muted-foreground/30'}`} />
              <span className="text-[10px] leading-tight text-muted-foreground">{format(new Date(`${o.date}T00:00:00`), 'd MMM')}</span>
            </div>
          );
          return o.href ? (
            <Link key={`${o.date}-${i}`} to={o.href} className="flex flex-1 flex-col items-center gap-1 hover:opacity-80">
              {dot}
            </Link>
          ) : (
            <div key={`${o.date}-${i}`} className="flex flex-1">{dot}</div>
          );
        })}
      </div>
    </div>
  );
}

function InsightRow({ row, onDismiss }: { row: Row; onDismiss?: (row: Row) => void }) {
  const { t } = useTranslation('dashboard');
  const [open, setOpen] = useState(false);
  const hasDetail = Boolean(row.noticed || (row.occurrences && row.occurrences.length));
  return (
    <li className="group py-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-foreground first-letter:uppercase">{row.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{row.sentence}</p>
          {/* The person's own words, when we have them — shown up front
              rather than hidden behind a tap, since this is the clearest
              evidence this item actually came from what they said. */}
          {row.quote && <p className="mt-1.5 border-l-2 border-primary/25 pl-2.5 text-xs italic leading-5 text-muted-foreground">&ldquo;{row.quote}&rdquo;</p>}
        </div>
        {row.factIds?.length && onDismiss && (
          <button
            type="button"
            onClick={() => onDismiss(row)}
            aria-label={t('growthPage.dismissAriaLabel')}
            title={t('growthPage.dismissAriaLabel')}
            className="mt-0.5 shrink-0 p-0.5 opacity-0 text-muted-foreground transition-opacity hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {hasDetail && (
          <button type="button" onClick={() => setOpen((v) => !v)} className="mt-0.5 shrink-0 p-0.5" aria-expanded={open} aria-label="Show more">
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {open && hasDetail && (
        <div className="mt-3 space-y-2 border-l-2 border-primary/25 pl-3 text-sm leading-6">
          {row.noticed && <p className="text-foreground/85">{row.noticed}</p>}
          {row.occurrences && row.occurrences.length > 0 && <OccurrenceTimeline occurrences={row.occurrences} count={row.count} />}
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

function RowList({ rows, empty, onDismiss }: { rows: Row[]; empty: string; onDismiss?: (row: Row) => void }) {
  const { t } = useTranslation('dashboard');
  const [all, setAll] = useState(false);
  if (!rows.length) return <p className="text-sm leading-6 text-muted-foreground">{empty}</p>;
  const shown = all ? rows : rows.slice(0, VISIBLE);
  return (
    <>
      <ul className="divide-y divide-border">{shown.map((r) => <InsightRow key={r.key} row={r} onDismiss={onDismiss} />)}</ul>
      {!all && rows.length > VISIBLE && (
        <button type="button" onClick={() => setAll(true)} className="mt-1 text-xs font-medium text-muted-foreground hover:text-foreground">
          {t('growthPage.showMore', { count: rows.length - VISIBLE, defaultValue: 'Show {{count}} more' })}
        </button>
      )}
    </>
  );
}

type Tab = 'patterns' | 'goingWell' | 'changing' | 'helps';

export function InsightTabs({
  real, patterns, goingWell, changes, carrying, habitImpacts, helps, realHelps,
}: {
  real?: { patterns?: RealLifeItem[]; goingWell?: RealLifeItem[]; changing?: RealLifeItem[] };
  patterns: PatternItem[];
  goingWell: PatternItem[];
  changes: ChangeItem[];
  carrying: CarryingTrendItem[];
  habitImpacts?: HabitImpactItem[];
  helps: HelpItem[];
  realHelps?: RealLifeItem[];
}) {
  const { t } = useTranslation('dashboard');
  const { forget } = useMemoryFacts();
  const [tab, setTab] = useState<Tab>('patterns');
  const [showExploring, setShowExploring] = useState(false);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [dismissTarget, setDismissTarget] = useState<Row | null>(null);

  const confirmDismiss = () => {
    if (!dismissTarget) return;
    setDismissed((prev) => new Set(prev).add(dismissTarget.key));
    dismissTarget.factIds?.forEach((id) => forget(id));
    setDismissTarget(null);
  };

  const notDismissed = (rows: Row[]) => rows.filter((r) => !dismissed.has(r.key));

  const patternRows = notDismissed(dedupe([...fromReal(real?.patterns), ...fromPatterns(patterns)]));
  const goingWellRows = notDismissed(dedupe([...fromReal(real?.goingWell), ...fromPatterns(goingWell)]));
  const changingRows = notDismissed(dedupe([
    ...fromReal(real?.changing),
    ...carrying.filter((c) => c.trend && c.trend !== 'flat').map((c) => ({ key: `c-${c.id}`, label: c.label, sentence: c.sentence })),
    ...(habitImpacts ?? []).map((h) => ({ key: `h-${h.id}`, label: h.label, sentence: h.sentence })),
    // Numeric mood/stress/sleep/energy trend deltas are already covered by
    // the score card above; only the named-topic shifts belong here.
    ...changes.filter((c) => c.direction !== 'flat' && c.specific).map((c) => ({ key: `x-${c.key}`, label: c.label, sentence: c.sentence })),
  ]));
  const proven = helps.filter((h) => h.status === 'helped before');
  const exploring = helps.filter((h) => h.status !== 'helped before');
  const helpsRows = notDismissed(dedupe([
    ...fromReal(realHelps),
    ...proven.map((h) => ({ key: `h-${h.label}`, label: h.label, sentence: h.sentence, href: h.href, actionLabel: t('growthPage.doItNow') })),
  ]));

  const rowsByTab: Record<Tab, Row[]> = { patterns: patternRows, goingWell: goingWellRows, changing: changingRows, helps: helpsRows };
  const emptyByTab: Record<Tab, string> = {
    patterns: t('growthPage.learning.patterns'),
    goingWell: t('growthPage.learning.goingWell'),
    changing: t('growthPage.learning.changingEmpty'),
    helps: t('growthPage.learning.helps'),
  };
  const subtitleByTab: Record<Tab, string> = {
    patterns: t('growthPage.sections.patternsSubtitle'),
    goingWell: t('growthPage.sections.goingWellSubtitle'),
    changing: t('growthPage.sections.changesSubtitle'),
    helps: t('growthPage.sections.helpsSubtitle'),
  };
  const tabs: Array<[Tab, string]> = [
    ['patterns', t('growthPage.tabs.patterns')],
    ['goingWell', t('growthPage.tabs.goingWell')],
    ['changing', t('growthPage.tabs.changing')],
    ['helps', t('growthPage.tabs.helps')],
  ];

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label={t('growthPage.sections.combinedPatternsTitle', { defaultValue: 'Insight category' })}>
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-md px-2 py-2 text-xs font-medium ${tab === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{subtitleByTab[tab]}</p>
      <div className="mt-4">
        <RowList key={tab} rows={rowsByTab[tab]} empty={emptyByTab[tab]} onDismiss={setDismissTarget} />
        {tab === 'helps' && exploring.length > 0 && (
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
      </div>

      <AlertDialog open={!!dismissTarget} onOpenChange={(open) => !open && setDismissTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('growthPage.dismissConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('growthPage.dismissConfirmBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('growthPage.dismissCancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDismiss}>{t('growthPage.dismissConfirmAction')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
