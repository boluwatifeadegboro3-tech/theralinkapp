import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { formatRegion } from '@/lib/regionLabels';

const cream = '#FAF7F2';
const forest = '#2F4F3E';
const taupe = '#8A7F72';
const taupeBorder = '#E3DDD3';

interface LiveUser {
  id: string;
  name: string;
  email: string | null;
  country: string | null;
  signup_source: string | null;
  created_at: string;
  last_active_at: string | null;
  current_streak: number | null;
  is_therapist: boolean | null;
  check_ins: number;
  reflections: number;
  ai_chats: number;
  latest_mood: number | null;
  therapist_connected: boolean;
}


interface Counts {
  online_now: number;
  active_today: number;
  active_week: number;
  active_month: number;
  total_users: number;
}

/** "Now", "18 seconds ago", "2m 13s ago", "2h 14m ago", "Yesterday", "5 days ago". */
export function relativeLastActive(iso: string | null): string {
  if (!iso) return 'Never';
  const then = new Date(iso).getTime();
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (secs < 10) return 'Now';
  if (secs < 60) return `${secs} seconds ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ${secs % 60}s ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString();
}

function exactStamp(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} ${d.toLocaleTimeString()}`;
}

/**
 * Founder-only presence and user directory. Refreshes every 20 seconds and
 * re-renders relative times every second so "last active" is genuinely live.
 */
export function FounderLiveUsers() {
  const [users, setUsers] = useState<LiveUser[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, forceTick] = useState(0);
  const searchRef = useRef(search);
  searchRef.current = search;

  const load = useCallback(async () => {
    const { data, error: rpcError } = await supabase.rpc('founder_live_users' as any, {
      _limit: 200,
      _search: searchRef.current.trim() || null,
    });
    setLoading(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setError(null);
    setCounts((data as any)?.counts ?? null);
    setUsers(((data as any)?.users ?? []) as LiveUser[]);
  }, []);

  useEffect(() => {
    void load();
    const poll = setInterval(() => void load(), 20_000);
    const tick = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 350);
    return () => clearTimeout(t);
  }, [search, load]);

  const cards = useMemo(
    () => [
      { label: 'Online now', value: counts?.online_now ?? 0 },
      { label: 'Active today', value: counts?.active_today ?? 0 },
      { label: 'Active this week', value: counts?.active_week ?? 0 },
      { label: 'Active this month', value: counts?.active_month ?? 0 },
      { label: 'Total users', value: counts?.total_users ?? 0 },
    ],
    [counts],
  );

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: taupe }}>
          Live presence
        </h2>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        >
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-md px-4 py-3" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
            <p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: taupe }}>{c.label}</p>
            <p className="text-2xl font-medium mt-1" style={{ color: forest }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: taupe }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="w-full pl-9 pr-3 py-2 rounded-md text-sm bg-transparent outline-none"
            style={{ border: `1px solid ${taupeBorder}`, color: forest }}
          />
        </div>
      </div>

      {error && <p className="text-sm" style={{ color: '#B85A3E' }}>{error}</p>}
      {loading && <p className="text-sm" style={{ color: taupe }}>Loading users…</p>}

      {!loading && (
        <div className="overflow-x-auto rounded-md" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: cream, color: taupe }} className="text-[10px] uppercase tracking-[0.12em]">
                {['User', 'Signed up from', 'Role', 'Region', 'Therapist', 'Check-ins', 'Journals', 'AI', 'Streak', 'Last active', 'Last seen'].map((h) => (
                  <th key={h} className="text-left font-medium px-3 py-2 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const online = u.last_active_at && Date.now() - new Date(u.last_active_at).getTime() < 120_000;
                return (
                  <tr key={u.id} style={{ borderTop: `1px solid ${taupeBorder}`, color: forest }}>
                    <td className="px-3 py-2">
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs" style={{ color: taupe }}>{u.email ?? '—'}</div>
                    </td>
                    <td className="px-3 py-2 capitalize">{u.signup_source || 'Direct'}</td>
                    <td className="px-3 py-2">{u.is_therapist ? 'Therapist' : 'Client'}</td>
                    <td className="px-3 py-2">{formatRegion(u.country)}</td>
                    <td className="px-3 py-2">{u.therapist_connected ? 'Connected' : '—'}</td>
                    <td className="px-3 py-2">{u.check_ins}</td>
                    <td className="px-3 py-2">{u.reflections}</td>
                    <td className="px-3 py-2">{u.ai_chats}</td>
                    <td className="px-3 py-2">{u.current_streak ?? 0}</td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full"
                          style={{ background: online ? '#3F8F65' : taupeBorder }}
                        />
                        {online ? 'Online' : relativeLastActive(u.last_active_at)}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs" style={{ color: taupe }}>
                      {exactStamp(u.last_active_at)}
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-3 py-6 text-center text-sm" style={{ color: taupe }}>
                    No users match that search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
