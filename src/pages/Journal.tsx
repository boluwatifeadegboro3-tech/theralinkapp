import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, SlidersHorizontal, Plus, ChevronDown, Info, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { EntryDetailDialog, type JournalEntryRow } from '@/components/journal';
import { cleanAiText } from '@/lib/text/cleanAiText';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
}

type Period = '7d' | '30d' | '90d' | 'all';
type Mood = 'all' | 'good' | 'ok' | 'hard';

const CREAM = '#f4f1ea';
const CREAM_2 = '#eceae3';
const BORDER = '#e8e3d8';
const INK = '#1e1e18';
const INK_2 = '#3a3830';
const MUTED = '#9e9889';
const MUTED_2 = '#7a7264';
const FOREST = '#2d4a3e';

const periodLabel: Record<Period, string> = { '7d': '7 days', '30d': '30 days', '90d': '3 months', all: 'All time' };
const moodLabel: Record<Mood, string> = { all: 'All moods', good: 'Good days', ok: 'Okay days', hard: 'Hard days' };

const moodEmoji = (s: number) => (s >= 8 ? '🌿' : s >= 6 ? '🌤' : s >= 4 ? '🌥' : '🌧');
const moodColor = (s: number) => (s >= 8 ? '#2d4a3e' : s >= 6 ? '#7a9e8e' : s >= 4 ? '#9e9889' : '#b08a7a');

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  const yesterday = d.toDateString() === y.toDateString();
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  if (sameDay) return `Today, ${t}`;
  if (yesterday) return `Yesterday, ${t}`;
  return d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
};

export default function Journal() {
  usePageMeta(PAGE_META.journal);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [infoOpen, setInfoOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState<Period>('30d');
  const [mood, setMood] = useState<Mood>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected, setSelected] = useState<JournalEntryRow | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      let q = supabase.from('check_ins').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (period !== 'all') {
        const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
        const since = new Date(); since.setDate(since.getDate() - days);
        q = q.gte('created_at', since.toISOString());
      }
      const { data } = await q;
      if (data) setCheckIns(data);
      setLoading(false);
    })();
  }, [user, period]);

  const filtered = useMemo(
    () => checkIns.filter((c) => {
      if (search) {
        const s = search.toLowerCase();
        const okText = c.reflection_text?.toLowerCase().includes(s) || c.feeling_tags?.some((t) => t.toLowerCase().includes(s));
        if (!okText) return false;
      }
      if (mood === 'good' && c.mood_int < 7) return false;
      if (mood === 'ok' && (c.mood_int < 4 || c.mood_int > 6)) return false;
      if (mood === 'hard' && c.mood_int > 3) return false;
      return true;
    }),
    [checkIns, search, mood],
  );

  const activeFilters = period !== '30d' || mood !== 'all';

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: CREAM }}>
        <div className="animate-pulse" style={{ color: MUTED }}>Opening your journal…</div>
      </div>
    );
  }

  return (
    <div style={{ background: CREAM, minHeight: '100vh', paddingBottom: 110, fontFamily: "'DM Sans', sans-serif", color: INK }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap');
        @keyframes jSlide { from { opacity:0; transform: translateY(-4px);} to {opacity:1; transform: translateY(0);} }
        @keyframes jFade { from {opacity:0;} to {opacity:1;} }
      `}</style>

      {/* Sticky header */}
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
        <div className="max-w-2xl mx-auto md:mx-0 md:ml-0 md:pl-2" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => goBack()} aria-label="Back" style={{ color: '#6b6558', display: 'inline-flex', padding: 2, background: 'transparent', border: 'none', cursor: 'pointer' }}>
              <ArrowLeft size={18} />
            </button>
            <span style={{ fontSize: 17, fontWeight: 500, letterSpacing: '-0.01em' }}>Journal</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto md:mx-0" style={{ padding: '0 20px' }}>
        {/* Info strip */}
        <div style={{ marginTop: 14 }}>
          <button
            onClick={() => setInfoOpen((v) => !v)}
            aria-expanded={infoOpen}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 0', color: MUTED, fontSize: 12, letterSpacing: '0.02em', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <Info size={13} />
            <span>What this is for</span>
            <ChevronDown size={11} style={{ transform: infoOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.18s' }} />
          </button>
          {infoOpen && (
            <p
              style={{
                fontSize: 13,
                color: MUTED_2,
                lineHeight: 1.6,
                padding: '8px 0 10px 19px',
                borderLeft: `2px solid #ddd8ce`,
                marginLeft: 6,
                animation: 'jSlide 0.18s ease',
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
              }}
            >
              Get your thoughts out of your head. A private space to process and reflect on your experiences.
            </p>
          )}
        </div>

        {/* Title row */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 18, marginBottom: 4, gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 30, color: INK, lineHeight: 1, letterSpacing: '-0.02em', margin: 0 }}>
              Your journal
            </h1>
            <p style={{ fontSize: 12, color: MUTED, marginTop: 5 }}>{checkIns.length} entries recorded</p>
          </div>
          <Link
            to="/journal/new"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: FOREST, color: 'hsl(var(--cream))', borderRadius: 999, padding: '9px 16px', fontSize: 13, fontWeight: 500, letterSpacing: '0.01em', textDecoration: 'none', flexShrink: 0 }}
          >
            <Plus size={13} strokeWidth={2.2} />
            New entry
          </Link>
        </div>

        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 12, padding: '10px 14px', marginTop: 16 }}>
          <Search size={15} color="#b0aa9e" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search entries..."
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: '#2a2a22', fontFamily: 'inherit' }}
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="Clear search" style={{ background: 'none', border: 'none', color: '#b0aa9e', cursor: 'pointer', display: 'inline-flex' }}>
              <X size={12} />
            </button>
          )}
        </div>

        {/* Filter pill */}
        <div style={{ marginTop: 10, position: 'relative' }}>
          <button
            onClick={() => setFilterOpen((v) => !v)}
            aria-expanded={filterOpen}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: activeFilters ? FOREST : '#fff',
              border: `1px solid ${activeFilters ? FOREST : BORDER}`,
              borderRadius: 999,
              padding: '7px 14px',
              fontSize: 12,
              fontWeight: 500,
              color: activeFilters ? '#fff' : '#5a564e',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
          >
            <SlidersHorizontal size={13} />
            {activeFilters ? `${periodLabel[period]} · ${moodLabel[mood]}` : `Filter · ${periodLabel[period]}`}
            <ChevronDown size={11} style={{ transform: filterOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.18s' }} />
          </button>

          {filterOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                background: '#fff',
                border: `1px solid ${BORDER}`,
                borderRadius: 14,
                padding: 16,
                boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                zIndex: 30,
                minWidth: 260,
                animation: 'jSlide 0.15s ease',
              }}
            >
              <p style={{ fontSize: 11, color: MUTED, letterSpacing: '0.06em', marginBottom: 8, textTransform: 'uppercase' }}>Period</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {(Object.keys(periodLabel) as Period[]).map((v) => (
                  <button key={v} onClick={() => setPeriod(v)} style={chipStyle(period === v)}>{periodLabel[v]}</button>
                ))}
              </div>
              <p style={{ fontSize: 11, color: MUTED, letterSpacing: '0.06em', marginBottom: 8, textTransform: 'uppercase' }}>Mood</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(Object.keys(moodLabel) as Mood[]).map((v) => (
                  <button key={v} onClick={() => setMood(v)} style={chipStyle(mood === v)}>{moodLabel[v]}</button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, paddingTop: 12, borderTop: `1px solid ${BORDER}` }}>
                <button onClick={() => { setPeriod('30d'); setMood('all'); }} style={{ fontSize: 12, color: MUTED, background: 'none', border: 'none', cursor: 'pointer' }}>Reset</button>
                <button onClick={() => setFilterOpen(false)} style={{ fontSize: 12, fontWeight: 500, color: FOREST, background: 'none', border: 'none', cursor: 'pointer' }}>Done</button>
              </div>
            </div>
          )}
        </div>

        {/* List */}
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {loading ? (
            <p style={{ color: MUTED, fontSize: 13, textAlign: 'center', padding: 32 }}>Gathering your entries…</p>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ color: MUTED, fontSize: 13 }}>
                {search || activeFilters ? 'Nothing matches these filters yet.' : 'A safe place for thoughts you don\u2019t want to lose. Start when you\u2019re ready.'}
              </p>
              {(search || activeFilters) && (
                <button onClick={() => { setSearch(''); setPeriod('30d'); setMood('all'); }} style={{ marginTop: 10, fontSize: 12, color: FOREST, background: 'none', border: 'none', cursor: 'pointer' }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            filtered.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => navigate(`/journal/entry/${entry.id}`)}
                style={{
                  background: '#fff',
                  borderRadius: 14,
                  padding: '14px 16px',
                  border: '1px solid #ece9e0',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'inherit',
                  animation: `jFade 0.2s ease ${i * 0.04}s both`,
                  display: 'block',
                  width: '100%',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8 }}>
                  <span style={{ fontSize: 11, color: MUTED, fontWeight: 500 }}>{fmtDate(entry.created_at)}</span>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: moodColor(entry.mood_int) }}>{moodEmoji(entry.mood_int)} mood {entry.mood_int}/10</span>
                    <span style={{ fontSize: 11, color: entry.stress_int > 5 ? '#b08a7a' : MUTED }}>stress {entry.stress_int}/10</span>
                  </div>
                </div>
                {entry.reflection_text && (
                  <p
                    style={{
                      fontSize: 13,
                      color: INK_2,
                      lineHeight: 1.55,
                      fontFamily: "'Cormorant Garamond', serif",
                      fontStyle: 'italic',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      margin: 0,
                    }}
                  >
                    {cleanAiText(entry.reflection_text)}
                  </p>
                )}
              </button>
            ))
          )}
        </div>
      </main>

      <EntryDetailDialog
        entry={selected}
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
        onDeleted={(id) => setCheckIns((prev) => prev.filter((c) => c.id !== id))}
      />

      <MobileBottomNav />
    </div>
  );
}

const iconBtn: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: '50%',
  background: CREAM_2,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  cursor: 'pointer',
};

function chipStyle(active: boolean): React.CSSProperties {
  return {
    padding: '5px 12px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 500,
    background: active ? FOREST : CREAM,
    color: active ? '#fff' : '#5a564e',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.12s',
  };
}
