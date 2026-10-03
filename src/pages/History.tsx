import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, BookmarkCheck, ChevronRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { type JournalEntryRow } from '@/components/journal';
import { JournalCard } from '@/components/history/JournalCard';
import { CheckinCard } from '@/components/history/CheckinCard';
import { RitualCard } from '@/components/history/RitualCard';
import { historyEntryKind } from '@/lib/historyEntry';
import { useSavedWork } from '@/hooks/useSavedWork';

interface Row extends JournalEntryRow {
  entry_type: 'journal' | 'check_in';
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
}

type Filter = 'all' | 'checkins' | 'journal' | 'ritual';

/** Which group of the history an entry belongs to. */
function categoryFor(r: Row): Exclude<Filter, 'all'> {
  const kind = historyEntryKind(r);
  if (kind === 'journal') return 'journal';
  if (kind === 'evening_ritual') return 'ritual';
  return 'checkins';
}

const CREAM = 'hsl(var(--cream))';
const SOFT_BORDER = 'rgba(74,124,106,0.18)';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage))';

const INITIAL_PAGE = 10;
const PAGE_SIZE = 20;
const DB_FETCH_BATCH = 500;

const HISTORY_COLUMNS =
  'id, entry_type, title, mood_int, stress_int, reflection_text, feeling_tags, mood_words, body_zones, opening_question, opening_answer, one_sentence, voice_used, time_band, reflection, additional_notes, next_steps, helped_response, created_at, mode';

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
  return d.toLocaleDateString(undefined, opts).toUpperCase();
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

  const tabParam = searchParams.get('tab');
  const initialFilter: Filter =
    tabParam === 'journal' || tabParam === 'checkins' || tabParam === 'ritual'
      ? tabParam
      : 'all';

  const [filter, setFilter] = useState<Filter>(initialFilter);
  const { items: savedItems, loading: savedLoading } = useSavedWork(4);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE);
  // Older than the initial DB_FETCH_BATCH rows previously had no way to be
  // reached at all — "View all entries" only paged through what was already
  // in memory. hasMoreInDb tracks whether the last fetch filled a full
  // batch (meaning there may be older rows still unfetched).
  const [hasMoreInDb, setHasMoreInDb] = useState(false);
  const [fetchingMore, setFetchingMore] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', filter);
    setSearchParams(next, { replace: true });
    setVisibleCount(INITIAL_PAGE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('check_ins')
        .select(HISTORY_COLUMNS)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(0, DB_FETCH_BATCH - 1);
      if (data) {
        setRows(data as Row[]);
        setHasMoreInDb(data.length === DB_FETCH_BATCH);
      }
      setLoading(false);
    })();
  }, [user]);

  const loadMore = async () => {
    const nextVisible = visibleCount + PAGE_SIZE;
    // Only hit the database once the next page would need rows we haven't
    // fetched yet — otherwise this is just paging through what's in memory.
    if (nextVisible > filtered.length && hasMoreInDb && user && !fetchingMore) {
      setFetchingMore(true);
      const { data } = await supabase
        .from('check_ins')
        .select(HISTORY_COLUMNS)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(rows.length, rows.length + DB_FETCH_BATCH - 1);
      if (data) {
        setRows((prev) => [...prev, ...(data as Row[])]);
        setHasMoreInDb(data.length === DB_FETCH_BATCH);
      }
      setFetchingMore(false);
    }
    setVisibleCount(nextVisible);
  };

  const filtered = useMemo(
    () => (filter === 'all' ? rows : rows.filter((r) => categoryFor(r) === filter)),
    [rows, filter],
  );

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const grouped = useMemo(() => groupByDay(visible, t), [visible, t]);
  // Also offer "load more" when the current filter has run out locally but
  // there may be further-back rows in the database that still match it.
  const hasMore = filtered.length > visibleCount || hasMoreInDb;


  if (authLoading) {
    return <div className="route-frame" style={{ background: CREAM }} aria-hidden />;
  }

  return (
    <div
      style={{
        background: CREAM,
        minHeight: '100vh',
        paddingBottom: 110,
        fontFamily: "'DM Sans', sans-serif",
        color: INK,
      }}
    >
      <DesktopShell>
      {/* Header */}
      <header
        style={{
          padding: '16px 20px 14px',
          background: CREAM,
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          className="w-full max-w-screen-md mx-auto lg:max-w-none lg:mx-0"
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <button
            type="button"
            onClick={() => goBack()}
            aria-label={t('historyPage.back')}
            style={{
              color: '#6b6558',
              display: 'inline-flex',
              padding: 2,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={18} />
          </button>
        </div>
      </header>

      <main className="w-full max-w-screen-md mx-auto xl:max-w-3xl xl:mx-0" style={{ padding: '0 20px' }}>
        {/* Quiet title */}
        <div style={{ marginTop: 8, marginBottom: 28 }}>
          <p
            style={{
              fontSize: 10,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: SAGE,
              fontWeight: 700,
              margin: 0,
            }}
          >
            {t('historyPage.eyebrow')}
          </p>
          <h1
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: 26,
              color: FOREST,
              margin: '6px 0 4px 0',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
            }}
          >
            {t('historyPage.title')}
          </h1>
        </div>


        {/* One compact filter control */}
        <div
          role="tablist"
          aria-label={t('historyPage.filterAria')}
          style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}
        >
          {([
            { id: 'all', label: t('historyPage.filters.all') },
            { id: 'checkins', label: t('historyPage.filters.checkins') },
            { id: 'journal', label: t('historyPage.filters.journal') },
            { id: 'ritual', label: t('historyPage.filters.ritual') },
          ] as { id: Filter; label: string }[]).map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                style={{
                  border: active ? `1px solid ${SAGE}` : `1px solid ${SOFT_BORDER}`,
                  background: active ? SAGE : 'transparent',
                  color: active ? 'hsl(var(--card))' : MUTED,
                  borderRadius: 999,
                  padding: '6px 12px',
                  cursor: 'pointer',
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 400,
                  fontFamily: 'inherit',
                  transition: 'all 0.15s',
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Saved from Toolkit — anything started/practiced in the Toolkit,
            with a direct link back to resume or redo it. Kept compact (a
            handful of items + "see all") so it doesn't compete with the
            check-in/journal timeline below, which is this page's main job. */}
        {!savedLoading && savedItems.length > 0 && (
          <section style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: SAGE, fontWeight: 700 }}>
                <BookmarkCheck size={13} aria-hidden="true" />
                {t('historyPage.savedFromToolkit.title')}
              </span>
              <button
                type="button"
                onClick={() => navigate('/saved')}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 12.5, color: MUTED, fontFamily: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                {t('historyPage.savedFromToolkit.seeAll')}
              </button>
            </div>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
              {savedItems.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <button
                    type="button"
                    onClick={() => navigate(item.route)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                      borderRadius: 12, border: `1px solid ${SOFT_BORDER}`, background: 'hsl(var(--card))',
                      padding: '10px 12px', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                    }}
                  >
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 13.5, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
                      <span style={{ display: 'block', fontSize: 11, color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.source}</span>
                    </span>
                    <ChevronRight size={14} color={MUTED} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Timeline */}
        {loading ? (
          <p
            style={{
              color: MUTED,
              fontSize: 14,
              textAlign: 'center',
              padding: 40,
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              margin: 0,
            }}
          >
            {t('historyPage.gathering')}
          </p>
        ) : filtered.length === 0 ? (
          <p
            style={{
              color: INK_SOFT,
              fontSize: 18,
              textAlign: 'center',
              padding: '48px 16px',
              margin: 0,
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              lineHeight: 1.55,
            }}
          >
            {t('historyPage.emptyState')}
          </p>
        ) : (
          <>
            {grouped.map((group, gi) => (
              <section key={group.key} style={{ marginBottom: 32 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      letterSpacing: '0.22em',
                      color: SAGE,
                      fontWeight: 700,
                    }}
                  >
                    {group.label}
                  </span>
                  <span style={{ flex: 1, height: 1, background: SOFT_BORDER }} />
                </div>
                <ul
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                  }}
                >
                  {group.items.map((r, i) => (
                    <li
                      key={r.id}
                      style={{ animation: `hFade 0.2s ease ${(gi * 0.05) + (i * 0.02)}s both` }}
                    >
                      {(() => {
                        const open = () => navigate(`/journal/entry/${r.id}`);
                        // Each kind of entry reads as itself, not as one card
                        // with a different label on top.
                        switch (categoryFor(r)) {
                          case 'journal': return <JournalCard entry={r} onOpen={open} />;
                          case 'ritual': return <RitualCard entry={r} onOpen={open} />;
                          default: return <CheckinCard entry={r} onOpen={open} />;
                        }
                      })()}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {hasMore && (
              <div style={{ marginTop: 8, textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={fetchingMore}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '8px 16px',
                    cursor: fetchingMore ? 'default' : 'pointer',
                    fontSize: 13,
                    color: MUTED,
                    fontFamily: 'inherit',
                    textDecoration: 'underline',
                    textUnderlineOffset: 4,
                  }}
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
