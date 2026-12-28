import { SavedWork } from '@/components/history/SavedWork';
import { DailyPracticeHistory } from '@/components/history/DailyPracticeHistory';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useToast } from '@/hooks/use-toast';
import { type JournalEntryRow } from '@/components/journal';
import { JournalCard } from '@/components/history/JournalCard';
import { CheckinCard } from '@/components/history/CheckinCard';
import { RitualCard } from '@/components/history/RitualCard';
import { ReflectionCard } from '@/components/history/ReflectionCard';
import { MomentCard } from '@/components/history/MomentCard';
import { GuideReflectionsSection } from '@/components/history/GuideReflectionsSection';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import HISTORY_HERO from '@/assets/circle-hills.webp';
import { historyEntryKind } from '@/lib/historyEntry';
import { dateLanguage } from '@/lib/dateFormat';

interface Row extends JournalEntryRow {
  entry_type: 'journal' | 'check_in' | 'moment';
  title?: string | null;
  mode?: string | null;
  stress_int?: number | null;
  mood_words?: string[] | null;
  body_zones?: string[] | null;
  opening_question?: string | null;
  opening_answer?: string | null;
  one_sentence?: string | null;
  voice_used?: boolean | null;
  time_band?: string | null;
  reflection?: string | null;
  additional_notes?: any;
  next_steps?: any;
  helped_response?: string | null;
  moment_type?: string | null;
  trigger_text?: string | null;
  free_text?: string | null;
}

type Filter = 'all' | 'checkins' | 'guides' | 'journal' | 'ritual' | 'toolkit' | 'moments' | 'saved';

/** Which group of the history an entry belongs to. Reflections saved from a
 * Toolkit tool or a chosen Moment get their own "Toolkit" group instead of
 * being folded into the generic check-ins bucket; a Moment flow's own
 * check_ins row (THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md) gets its own
 * "Moments" group rather than reading as an ordinary check-in. */
function categoryFor(r: Row): Exclude<Filter, 'saved' | 'guides' | 'all'> {
  const kind = historyEntryKind(r);
  if (kind === 'moment') return 'moments';
  if (kind === 'journal') return 'journal';
  if (kind === 'evening_ritual') return 'ritual';
  if (kind === 'reflection') return 'toolkit';
  return 'checkins';
}

const EMPTY_ACTION = 'mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-7 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
const INITIAL_PAGE = 10;
const PAGE_SIZE = 20;
const DB_FETCH_BATCH = 500;

const HISTORY_COLUMNS =
  'id, entry_type, title, mood_int, stress_int, reflection_text, free_text, feeling_tags, mood_words, body_zones, opening_question, opening_answer, one_sentence, voice_used, time_band, reflection, additional_notes, next_steps, helped_response, created_at, mode, moment_type, trigger_text';

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** Today, Yesterday, then the real date — never a vague bucket. */
function dayLabel(d: Date, now: Date, t: TFunction): string {
  const a = new Date(now); a.setHours(0, 0, 0, 0);
  const b = new Date(d); b.setHours(0, 0, 0, 0);
  const diff = Math.round((a.getTime() - b.getTime()) / 86400000);
  if (diff <= 0) return t('historyPage.today');
  if (diff === 1) return t('historyPage.yesterday');
  const opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
  if (d.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
  return d.toLocaleDateString(dateLanguage(), opts).toUpperCase();
}

function groupByDay(rows: Row[], t: TFunction) {
  const now = new Date();
  const order: string[] = [];
  const map = new Map<string, Row[]>();
  const sorted = [...rows].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  for (const r of sorted) {
    const key = dayKey(new Date(r.created_at));
    if (!map.has(key)) { map.set(key, []); order.push(key); }
    map.get(key)!.push(r);
  }
  return order.map((key) => {
    const items = map.get(key)!;
    return { key, label: dayLabel(new Date(items[0].created_at), now, t), items };
  });
}

export default function History() {
  usePageMeta(PAGE_META.journal);
  const { t } = useTranslation('dashboard');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { goBack } = useSmartBack('/dashboard');
  const { toast } = useToast();

  const tabParam = searchParams.get('tab');
  const initialFilter: Filter =
    tabParam === 'all' || tabParam === 'guides' || tabParam === 'journal' || tabParam === 'checkins' || tabParam === 'ritual' || tabParam === 'toolkit' || tabParam === 'moments' || tabParam === 'saved'
      ? tabParam
      : 'all';

  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE);
  // Older than the initial DB_FETCH_BATCH rows previously had no way to be
  // reached at all — "View all entries" only paged through what was already
  // in memory. hasMoreInDb tracks whether the last fetch filled a full
  // batch (meaning there may be older rows still unfetched).
  const [hasMoreInDb, setHasMoreInDb] = useState(false);
  const [fetchingMore, setFetchingMore] = useState(false);

  const loadFirstPage = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('check_ins')
      .select(HISTORY_COLUMNS)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(0, DB_FETCH_BATCH - 1);
    if (error) {
      setFetchError(true);
    } else if (data) {
      setFetchError(false);
      setRows(data as Row[]);
      setHasMoreInDb(data.length === DB_FETCH_BATCH);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', filter);
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting pagination together with the URL sync above; both belong to the same external-sync effect
    setVisibleCount(INITIAL_PAGE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // The chosen section stays in view in the sliding row, including when a
  // link opens History straight on a later one (Saved, Reflections).
  const tabRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = tabRow.current;
    const chosen = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row || !chosen) return;
    const r = row.getBoundingClientRect();
    const c = chosen.getBoundingClientRect();
    if (c.left < r.left || c.right > r.right) row.scrollLeft += c.left - r.left - (r.width - c.width) / 2;
  }, [filter, authLoading]);

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside loadFirstPage run after its awaited Supabase call resolves, not synchronously in this effect
    loadFirstPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadMore = async () => {
    const nextVisible = visibleCount + PAGE_SIZE;
    // Only hit the database once the next page would need rows we haven't
    // fetched yet — otherwise this is just paging through what's in memory.
    if (nextVisible > filtered.length && hasMoreInDb && user && !fetchingMore) {
      setFetchingMore(true);
      const { data, error } = await supabase
        .from('check_ins')
        .select(HISTORY_COLUMNS)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(rows.length, rows.length + DB_FETCH_BATCH - 1);
      if (error) {
        toast({ title: t('historyPage.loadMoreFailed', { defaultValue: "Couldn't load more entries" }), variant: 'destructive' });
      } else if (data) {
        setRows((prev) => [...prev, ...(data as Row[])]);
        setHasMoreInDb(data.length === DB_FETCH_BATCH);
      }
      setFetchingMore(false);
    }
    setVisibleCount(nextVisible);
  };

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- deps are complete and categoryFor is a pure, stable module-level function; no babel-plugin-react-compiler runs in this build, so there's no real compiled-output divergence
  const filtered = useMemo(
    () => rows.filter((r) => {
      if (filter === 'all') return true;
      const c = categoryFor(r);
      // Journal holds evening reflections too; Moments holds Toolkit reflections.
      if (filter === 'journal') return c === 'journal' || c === 'ritual';
      if (filter === 'moments') return c === 'moments' || c === 'toolkit';
      return c === filter;
    }),
    [rows, filter],
  );

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const grouped = useMemo(() => groupByDay(visible, t), [visible, t]);
  // Also offer "load more" when the current filter has run out locally but
  // there may be further-back rows in the database that still match it.
  const hasMore = filtered.length > visibleCount || hasMoreInDb;

  // One selector row that slides sideways on phones: the four main views
  // first, then the three smaller ones.
  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: t('historyPage.filters.all', 'All') },
    { id: 'checkins', label: t('historyPage.filters.checkins') },
    { id: 'moments', label: t('historyPage.filters.moments') },
    { id: 'journal', label: t('historyPage.filters.journal') },
  ];
  const MORE: { id: Filter; label: string }[] = [
    { id: 'toolkit', label: t('historyPage.filters.dailyPractice', 'Daily practice') },
    { id: 'guides', label: t('historyPage.filters.reflections', 'Reflections') },
    { id: 'saved', label: t('historyPage.filters.saved', 'Saved') },
  ];

  if (authLoading) {
    return <div className="route-frame" aria-hidden />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-28">
      <DesktopShell>
        <main className="w-full max-w-3xl mx-auto px-5 pt-4">
          <div className="mb-5">
            <PhotoHeader
              image={HISTORY_HERO}
              title={t('historyPage.eyebrow')}
              subtitle={t('historyPage.subtitleV2', 'Everything you’ve written, in one place.')}
              back={{ fallback: '/dashboard', label: t('historyPage.back'), onClick: () => goBack() }}
            />
          </div>

          <div ref={tabRow} className="-mx-5 mb-8 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div
              role="tablist"
              aria-label={t('historyPage.filterAria')}
              className="flex w-max min-w-full gap-1 rounded-full bg-muted p-1"
            >
              {[...FILTERS, ...MORE].map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={(e) => { setFilter(f.id); e.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filter === 'saved' && <SavedWork />}
          {filter === 'guides' && <GuideReflectionsSection />}
          {filter === 'toolkit' && <DailyPracticeHistory />}

          {/* Timeline */}
          {filter === 'saved' || filter === 'guides' ? null : loading ? (
            <p className="font-display italic text-sm text-ink-muted text-center py-10">
              {t('historyPage.gathering')}
            </p>
          ) : fetchError ? (
            <div className="text-center py-12 px-4">
              <p className="font-display italic text-lg text-ink-soft leading-relaxed">
                {t('historyPage.loadError', { defaultValue: "Couldn't load your history. Check your connection and try again." })}
              </p>
              <button
                type="button"
                onClick={loadFirstPage}
                className="mt-4 text-sm text-ink-soft underline underline-offset-2"
              >
                {t('historyPage.tryAgain', { defaultValue: 'Try again' })}
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="font-display italic text-lg text-ink-soft leading-relaxed">
                {t('historyPage.emptyState')}
              </p>
              {/* Never a dead end: one way to make the first entry of this kind. */}
              {filter === 'journal' ? (
                <Link to="/journal/new" className={EMPTY_ACTION}>{t('dashboardPage.letItOut.write', 'Write it out')}</Link>
              ) : filter === 'moments' ? (
                <Link to="/moments" className={EMPTY_ACTION}>{t('dashboardPage.rightNow', 'Moments')}</Link>
              ) : filter === 'toolkit' ? null : (
                <Link to="/check-in" className={EMPTY_ACTION}>{t('dashboardPage.checkInPrompt.cta', 'Check in')}</Link>
              )}
            </div>
          ) : (
            <>
              {grouped.map((group, gi) => (
                <section key={group.key} className="mb-8">
                  <div className="flex items-center gap-3 mb-3.5">
                    <h2 className="m-0 font-sans text-[10px] tracking-[0.22em] text-sage font-bold">
                      {group.label}
                    </h2>
                    <span className="flex-1 h-px bg-sage/[0.18]" />
                  </div>
                  <ul className="flex flex-col gap-3 list-none p-0 m-0">
                    {group.items.map((r, i) => (
                      <li
                        key={r.id}
                        className="animate-fade-in"
                        style={{ animationDelay: `${(gi * 0.05) + (i * 0.02)}s` }}
                      >
                        {(() => {
                          const open = () => navigate(`/journal/entry/${r.id}`);
                          // Each kind of entry reads as itself, not as one card
                          // with a different label on top.
                          switch (categoryFor(r)) {
                            case 'journal': return <JournalCard entry={r} onOpen={open} />;
                            case 'ritual': return <RitualCard entry={r} onOpen={open} />;
                            case 'toolkit': return <ReflectionCard entry={r} onOpen={open} />;
                            case 'moments': return <MomentCard entry={r} onOpen={open} />;
                            default: return <CheckinCard entry={r} onOpen={open} />;
                          }
                        })()}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {hasMore && (
                <div className="mt-2 text-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={fetchingMore}
                    className="px-4 py-2 text-[13px] text-ink-muted underline underline-offset-4 disabled:cursor-default"
                  >
                    {fetchingMore ? t('historyPage.loadingMore') : t('historyPage.viewAllEntries')}
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
