import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Flame } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { EntryDetailDialog, type JournalEntryRow } from '@/components/journal';
import { JournalCard } from '@/components/history/JournalCard';
import { CheckinCard } from '@/components/history/CheckinCard';
import { HistoryInsightBanner } from '@/components/history/HistoryInsightBanner';

interface Row extends JournalEntryRow {
  entry_type: 'journal' | 'check_in';
  title?: string | null;
  mode?: string | null;
  stress_int?: number | null;
}

type Tab = 'journal' | 'checkins';
type PeriodKey = 'all' | 'week' | 'month';
type JournalFilter = 'all' | 'guided' | 'free';

const CREAM = '#f4f1ea';
const BORDER = '#e8e3d8';
const INK = '#1e1e18';
const MUTED = '#9e9889';
const FOREST = '#2d4a3e';

const periodCutoff = (p: PeriodKey): Date | null => {
  if (p === 'all') return null;
  const d = new Date();
  d.setDate(d.getDate() - (p === 'week' ? 7 : 30));
  return d;
};

function dateLabel(d: Date, now: Date): string {
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const dayStart = new Date(d); dayStart.setHours(0, 0, 0, 0);
  const datePart = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }).toUpperCase();
  if (dayStart.getTime() === today.getTime()) return `TODAY · ${datePart}`;
  if (dayStart.getTime() === yesterday.getTime()) return `YESTERDAY · ${datePart}`;
  const weekAgo = new Date(today); weekAgo.setDate(today.getDate() - 7);
  if (d >= weekAgo) return `${d.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase()} · ${datePart}`;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
}

function groupByDate(rows: Row[]) {
  const now = new Date();
  const groups: Record<string, Row[]> = {};
  const order: string[] = [];
  for (const r of rows) {
    const label = dateLabel(new Date(r.created_at), now);
    if (!groups[label]) { groups[label] = []; order.push(label); }
    groups[label].push(r);
  }
  return order.map((label) => ({ label, items: groups[label] }));
}

// streak in consecutive days ending today/yesterday
function computeStreak(dates: Date[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates.map((d) => {
    const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime();
  }));
  let streak = 0;
  const cursor = new Date(); cursor.setHours(0, 0, 0, 0);
  if (!set.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 1);
  while (set.has(cursor.getTime())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function History() {
  usePageMeta(PAGE_META.journal);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { goBack } = useSmartBack('/dashboard');

  const initialTab: Tab = searchParams.get('tab') === 'checkins' ? 'checkins' : 'journal';
  const [tab, setTab] = useState<Tab>(initialTab);
  const [period, setPeriod] = useState<PeriodKey>('all');
  const [journalFilter, setJournalFilter] = useState<JournalFilter>('all');
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<JournalEntryRow | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  // keep ?tab= in URL
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'journal') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('check_ins')
        .select('id, entry_type, title, mood_int, stress_int, reflection_text, feeling_tags, created_at, mode')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(500);
      if (data) setRows(data as Row[]);
      setLoading(false);
    })();
  }, [user]);

  const journalAll = useMemo(() => rows.filter((r) => r.entry_type === 'journal'), [rows]);
  const checkinsAll = useMemo(() => rows.filter((r) => r.entry_type !== 'journal'), [rows]);

  const visible = useMemo(() => {
    const cutoff = periodCutoff(period);
    const base = tab === 'journal' ? journalAll : checkinsAll;
    return base.filter((r) => {
      if (cutoff && new Date(r.created_at) < cutoff) return false;
      if (tab === 'journal' && journalFilter !== 'all') {
        const m = (r.mode || '').toLowerCase();
        if (journalFilter === 'guided' && m !== 'guided') return false;
        if (journalFilter === 'free' && m === 'guided') return false;
      }
      return true;
    });
  }, [rows, tab, period, journalFilter, journalAll, checkinsAll]);

  const grouped = useMemo(() => groupByDate(visible), [visible]);

  const journalStreak = useMemo(
    () => computeStreak(journalAll.map((r) => new Date(r.created_at))),
    [journalAll],
  );
  const checkinCount30 = useMemo(() => {
    const cutoff = periodCutoff('month')!;
    return checkinsAll.filter((r) => new Date(r.created_at) >= cutoff).length;
  }, [checkinsAll]);

  const checkinsVisible = useMemo(() => {
    const cutoff = periodCutoff(period);
    return checkinsAll.filter((r) => !cutoff || new Date(r.created_at) >= cutoff);
  }, [checkinsAll, period]);

  const checkinStats = useMemo(() => {
    const list = checkinsVisible;
    const moods = list.map((r) => r.mood_int).filter((m): m is number => typeof m === 'number');
    const avg = moods.length ? (moods.reduce((a, b) => a + b, 0) / moods.length) : 0;
    const streak = computeStreak(checkinsAll.map((r) => new Date(r.created_at)));
    return { count: list.length, avg, streak };
  }, [checkinsVisible, checkinsAll]);


  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: CREAM }}>
        <div className="animate-pulse" style={{ color: MUTED }}>Loading…</div>
      </div>
    );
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
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap');
        @keyframes hFade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* Header */}
      <header
        style={{
          padding: '16px 20px 14px',
          borderBottom: `1px solid ${BORDER}`,
          background: CREAM,
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          className="w-full max-w-screen-2xl mx-auto px-2 lg:px-8"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={() => goBack()}
              aria-label="Back"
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
            <span style={{ fontSize: 17, fontWeight: 500, letterSpacing: '-0.01em' }}>Your history</span>
          </div>
        </div>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto lg:px-8" style={{ padding: '0 20px' }}>
        {/* Title */}
        <div style={{ marginTop: 18, marginBottom: 16, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 600,
                fontSize: 32,
                color: INK,
                lineHeight: 1,
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              Your history
            </h1>
            <p style={{ fontSize: 12, color: MUTED, marginTop: 6 }}>
              {tab === 'journal'
                ? `${journalAll.length} journal ${journalAll.length === 1 ? 'entry' : 'entries'}`
                : `${checkinsAll.length} check-${checkinsAll.length === 1 ? 'in' : 'ins'} recorded`}
            </p>
          </div>
          {tab === 'journal' && (
            <Link
              to="/journal/new"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                background: FOREST,
                color: '#fff',
                borderRadius: 999,
                padding: '9px 16px',
                fontSize: 13,
                fontWeight: 500,
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <Plus size={13} strokeWidth={2.2} />
              New entry
            </Link>
          )}
        </div>

        {/* Segmented tabs */}
        <div
          role="tablist"
          aria-label="History tabs"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: '#fff',
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 4,
            gap: 4,
          }}
        >
          {(['journal', 'checkins'] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              style={{
                background: tab === t ? FOREST : 'transparent',
                color: tab === t ? '#fff' : '#5a564e',
                border: 'none',
                borderRadius: 9,
                padding: '9px 10px',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.15s',
              }}
            >
              {t === 'journal' ? 'Journal' : 'Check-ins'}
            </button>
          ))}
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
          {(['all', 'week', 'month'] as PeriodKey[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={chipStyle(period === p)}
            >
              {p === 'all' ? 'All time' : p === 'week' ? 'This week' : 'This month'}
            </button>
          ))}
          {tab === 'journal' && (
            <>
              <span style={{ width: 1, height: 18, background: BORDER, alignSelf: 'center', margin: '0 4px' }} />
              {(['all', 'guided', 'free'] as JournalFilter[]).filter((f) => f !== 'all').map((f) => (
                <button
                  key={f}
                  onClick={() => setJournalFilter(journalFilter === f ? 'all' : f)}
                  style={chipStyle(journalFilter === f)}
                >
                  {f === 'guided' ? 'Guided' : 'Free write'}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Insight banner / stats strip */}
        <div style={{ marginTop: 16 }}>
          {tab === 'journal' ? (
            <HistoryInsightBanner
              icon={<Flame size={18} />}
              title={journalStreak > 0 ? `${journalStreak}-day streak` : 'Start a streak'}
              subtitle={journalStreak > 0 ? `You've written ${journalStreak === 1 ? 'today' : `${journalStreak} days in a row`}` : 'Write today to begin'}
              actionLabel="Keep going"
              actionTo="/journal/new"
            />
          ) : (
            <div
              style={{
                background: FOREST,
                color: '#fff',
                borderRadius: 14,
                padding: '16px 8px',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
              }}
            >
              {[
                { v: checkinStats.count, label: period === 'all' ? 'Check-ins' : period === 'week' ? 'This week' : 'This month' },
                { v: checkinStats.avg ? checkinStats.avg.toFixed(1) : '—', label: 'Avg mood' },
                { v: checkinStats.streak, label: 'Day streak' },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: 'center', borderLeft: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.14)' }}>
                  <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "'Cormorant Garamond', serif", letterSpacing: '-0.01em', lineHeight: 1 }}>
                    {s.v}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)', marginTop: 6 }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>


        {/* List — quiet journal feel */}
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              fontSize: 10,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: MUTED,
              fontWeight: 400,
              marginBottom: 24,
            }}
          >
            Recent
          </div>

          {loading ? (
            <p
              style={{
                color: MUTED,
                fontSize: 13,
                textAlign: 'center',
                padding: 32,
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
              }}
            >
              Loading…
            </p>
          ) : visible.length === 0 ? (
            <p
              style={{
                color: MUTED,
                fontSize: 14,
                textAlign: 'center',
                padding: '32px 16px',
                margin: 0,
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                lineHeight: 1.5,
              }}
            >
              Nothing here yet. Your first check in is just a tap away.
            </p>
          ) : (
            <>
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
                {visible.slice(0, 3).map((r, i) => (
                  <li key={r.id} style={{ animation: `hFade 0.2s ease ${i * 0.04}s both` }}>
                    {tab === 'journal' ? (
                      <JournalCard entry={r} onOpen={() => setSelected(r as JournalEntryRow)} />
                    ) : (
                      <CheckinCard entry={r} onOpen={() => setSelected(r as JournalEntryRow)} />
                    )}
                  </li>
                ))}
              </ul>
              {visible.length > 3 && (
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      fontSize: 12,
                      color: MUTED,
                      fontFamily: 'inherit',
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                    }}
                  >
                    {showAll ? 'Show less' : `View all (${visible.length})`}
                  </button>
                </div>
              )}
              {showAll && visible.length > 3 && (
                <ul
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    listStyle: 'none',
                    padding: 0,
                    margin: '16px 0 0 0',
                  }}
                >
                  {visible.slice(3).map((r, i) => (
                    <li key={r.id} style={{ animation: `hFade 0.2s ease ${i * 0.02}s both` }}>
                      {tab === 'journal' ? (
                        <JournalCard entry={r} onOpen={() => setSelected(r as JournalEntryRow)} />
                      ) : (
                        <CheckinCard entry={r} onOpen={() => setSelected(r as JournalEntryRow)} />
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

      </main>

      <EntryDetailDialog
        entry={selected}
        open={!!selected}
        isCheckin={tab === 'checkins'}
        onOpenChange={(o) => !o && setSelected(null)}
        onDeleted={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      />


      <MobileBottomNav />
    </div>
  );
}

function chipStyle(active: boolean): React.CSSProperties {
  return {
    padding: '6px 13px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 500,
    background: active ? FOREST : '#fff',
    color: active ? '#fff' : '#5a564e',
    border: `1px solid ${active ? FOREST : BORDER}`,
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.12s',
  };
}
