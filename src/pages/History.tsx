import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { EntryDetailDialog, type JournalEntryRow } from '@/components/journal';
import { JournalCard } from '@/components/history/JournalCard';
import { CheckinCard } from '@/components/history/CheckinCard';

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
}

type Filter = 'all' | 'journal' | 'checkins';

const CREAM = '#f7f4ef';
const SOFT_BORDER = 'rgba(74,124,106,0.18)';
const INK = '#1e1e18';
const INK_SOFT = '#5a5648';
const MUTED = '#9e9889';
const FOREST = '#1e3a2f';
const SAGE = '#4a7c6a';

const INITIAL_PAGE = 10;
const PAGE_SIZE = 20;

type Bucket = 'today' | 'yesterday' | 'week' | 'earlier';
const BUCKET_LABELS: Record<Bucket, string> = {
  today: 'TODAY',
  yesterday: 'YESTERDAY',
  week: 'THIS WEEK',
  earlier: 'EARLIER',
};

function bucketFor(d: Date, now: Date): Bucket {
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const dStart = new Date(d); dStart.setHours(0, 0, 0, 0);
  const diff = (today.getTime() - dStart.getTime()) / 86400000;
  if (diff <= 0) return 'today';
  if (diff === 1) return 'yesterday';
  if (diff < 7) return 'week';
  return 'earlier';
}

function groupByBucket(rows: Row[]) {
  const now = new Date();
  const groups: Record<Bucket, Row[]> = { today: [], yesterday: [], week: [], earlier: [] };
  for (const r of rows) groups[bucketFor(new Date(r.created_at), now)].push(r);
  return (['today', 'yesterday', 'week', 'earlier'] as Bucket[])
    .filter((b) => groups[b].length > 0)
    .map((b) => ({ bucket: b, label: BUCKET_LABELS[b], items: groups[b] }));
}

export default function History() {
  usePageMeta(PAGE_META.journal);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { goBack } = useSmartBack('/dashboard');

  const initialFilter: Filter =
    searchParams.get('tab') === 'checkins' ? 'checkins'
    : searchParams.get('tab') === 'journal' ? 'journal'
    : 'all';

  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE);
  const [selected, setSelected] = useState<JournalEntryRow | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (filter === 'all') next.delete('tab');
    else next.set('tab', filter);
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
        .select('id, entry_type, title, mood_int, stress_int, reflection_text, feeling_tags, mood_words, body_zones, opening_question, opening_answer, one_sentence, voice_used, time_band, reflection, additional_notes, created_at, mode')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(500);
      if (data) setRows(data as Row[]);
      setLoading(false);
    })();
  }, [user]);

  const filtered = useMemo(() => {
    if (filter === 'journal') return rows.filter((r) => r.entry_type === 'journal');
    if (filter === 'checkins') return rows.filter((r) => r.entry_type !== 'journal');
    return rows;
  }, [rows, filter]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const grouped = useMemo(() => groupByBucket(visible), [visible]);
  const hasMore = filtered.length > visibleCount;

  const isCheckinRow = (r: Row) => r.entry_type !== 'journal';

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
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap');
        @keyframes hFade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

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
          className="w-full max-w-screen-md mx-auto"
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
        >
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
        </div>
      </header>

      <main className="w-full max-w-screen-md mx-auto" style={{ padding: '0 20px' }}>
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
            History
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
            A quiet record of what you noticed.
          </h1>
        </div>

        {/* Text filter chips (no pill backgrounds) */}
        <div
          role="tablist"
          aria-label="Filter entries"
          style={{ display: 'flex', gap: 18, marginBottom: 24 }}
        >
          {([
            { id: 'all', label: 'All' },
            { id: 'journal', label: 'Journal' },
            { id: 'checkins', label: 'Check ins' },
          ] as { id: Filter; label: string }[]).map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '4px 0',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  color: active ? SAGE : MUTED,
                  borderBottom: active ? `2px solid ${SAGE}` : '2px solid transparent',
                  fontFamily: 'inherit',
                  transition: 'all 0.15s',
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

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
            Gathering your check-ins…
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
            Your story starts with a single check-in. Take a moment when you&rsquo;re ready.
          </p>
        ) : (
          <>
            {grouped.map((group, gi) => (
              <section key={group.bucket} style={{ marginBottom: 32 }}>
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
                      {isCheckinRow(r) ? (
                        <CheckinCard entry={r} onOpen={() => setSelected(r as JournalEntryRow)} />
                      ) : (
                        <JournalCard entry={r} onOpen={() => setSelected(r as JournalEntryRow)} />
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {hasMore && (
              <div style={{ marginTop: 8, textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '8px 16px',
                    cursor: 'pointer',
                    fontSize: 13,
                    color: MUTED,
                    fontFamily: 'inherit',
                    textDecoration: 'underline',
                    textUnderlineOffset: 4,
                  }}
                >
                  View all entries
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <EntryDetailDialog
        entry={selected}
        open={!!selected}
        isCheckin={selected ? (rows.find((r) => r.id === selected.id)?.entry_type !== 'journal') : false}
        onOpenChange={(o) => !o && setSelected(null)}
        onDeleted={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      />

      <MobileBottomNav />
    </div>
  );
}
