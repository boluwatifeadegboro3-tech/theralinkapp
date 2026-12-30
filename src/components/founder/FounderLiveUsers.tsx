import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, RefreshCw } from 'lucide-react';
import { LoadFailed } from '@/components/common/LoadFailed';
import { AdminList, AdminRow } from '@/components/admin/AdminList';
import { supabase } from '@/integrations/supabase/client';
import { formatRegion } from '@/lib/regionLabels';
import type { TFunction } from 'i18next';

const cream = 'hsl(var(--card))';
const forest = 'hsl(var(--foreground))';
const taupe = 'hsl(var(--muted-foreground))';
const taupeBorder = 'hsl(var(--card-border))';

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
export function relativeLastActive(iso: string | null, t: TFunction): string {
  if (!iso) return t('founderLiveUsers.never');
  const then = new Date(iso).getTime();
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (secs < 10) return t('founderLiveUsers.now');
  if (secs < 60) return t('founderLiveUsers.secondsAgo', { count: secs });
  const mins = Math.floor(secs / 60);
  if (mins < 60) return t('founderLiveUsers.minutesSecondsAgo', { minutes: mins, seconds: secs % 60 });
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t('founderLiveUsers.hoursMinutesAgo', { hours: hrs, minutes: mins % 60 });
  const days = Math.floor(hrs / 24);
  if (days === 1) return t('founderLiveUsers.yesterday');
  if (days < 30) return t('founderLiveUsers.daysAgo', { count: days });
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
  const { t } = useTranslation('admin');
  const [users, setUsers] = useState<LiveUser[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, forceTick] = useState(0);
  const searchRef = useRef(search);
  useEffect(() => {
    searchRef.current = search;
  }, [search]);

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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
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
      { label: t('founderLiveUsers.onlineNow'), value: counts?.online_now ?? 0 },
      { label: t('founderLiveUsers.activeToday'), value: counts?.active_today ?? 0 },
      { label: t('founderLiveUsers.activeThisWeek'), value: counts?.active_week ?? 0 },
      { label: t('founderLiveUsers.activeThisMonth'), value: counts?.active_month ?? 0 },
      { label: t('founderLiveUsers.totalUsers'), value: counts?.total_users ?? 0 },
    ],
    [counts, t],
  );

  // Zeros would be untrue when nothing could be read.
  if (error && !counts) return <LoadFailed onRetry={() => void load()} />;

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2 className="text-[14px]" style={{ color: taupe }}>
          {t('founderLiveUsers.livePresence')}
        </h2>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[18px] text-[13px]"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        >
          <RefreshCw className="w-3 h-3" /> {t('founderLiveUsers.refresh')}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[18px] px-4 py-3" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
            <p className="text-[14px]" style={{ color: taupe }}>{c.label}</p>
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
            placeholder={t('founderLiveUsers.searchPlaceholder')}
            aria-label={t('founderLiveUsers.searchPlaceholder')}
            className="w-full pl-9 pr-3 py-2 rounded-[18px] text-sm bg-transparent outline-none"
            style={{ border: `1px solid ${taupeBorder}`, color: forest }}
          />
        </div>
      </div>

      {error && <p className="text-sm" style={{ color: 'hsl(var(--destructive))' }}>{error}</p>}
      {loading && <p className="text-sm" style={{ color: taupe }}>{t('founderLiveUsers.loadingUsers')}</p>}

      {!loading && (
        <div className="lg:hidden">
          {users.length === 0 ? <p className="text-[15px] text-foreground">{t('founderLiveUsers.noUsersMatch')}</p> : (
            <AdminList>
              {users.map((u) => (
                <AdminRow key={u.id} title={u.name} sub={[u.is_therapist ? t('founderLiveUsers.therapistLabel') : t('founderLiveUsers.client'), formatRegion(u.country)].filter(Boolean).join(' · ')} value={relativeLastActive(u.last_active_at, t)} />
              ))}
            </AdminList>
          )}
        </div>
      )}
      {!loading && (
        <div className="hidden overflow-x-auto rounded-[18px] lg:block" style={{ border: `1px solid ${taupeBorder}` }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: cream, color: taupe }} className="text-[14px]">
                {[
                  t('founderLiveUsers.columns.user'),
                  t('founderLiveUsers.columns.signedUpFrom'),
                  t('founderLiveUsers.columns.role'),
                  t('founderLiveUsers.columns.region'),
                  t('founderLiveUsers.columns.therapist'),
                  t('founderLiveUsers.columns.checkIns'),
                  t('founderLiveUsers.columns.journals'),
                  t('founderLiveUsers.columns.ai'),
                  t('founderLiveUsers.columns.streak'),
                  t('founderLiveUsers.columns.lastActive'),
                  t('founderLiveUsers.columns.lastSeen'),
                ].map((h) => (
                  <th key={h} className="text-left font-medium px-3 py-2 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                // eslint-disable-next-line react-hooks/purity -- "online now" display intentionally varies with wall-clock time; this component re-renders every second by design (see doc comment above) specifically so this stays live
                const online = u.last_active_at && Date.now() - new Date(u.last_active_at).getTime() < 6 * 60_000;
                return (
                  <tr key={u.id} style={{ borderTop: `1px solid ${taupeBorder}`, color: forest }}>
                    <td className="px-3 py-2">
                      <div className="font-medium">{u.name}</div>
                      <div className="text-[13px]" style={{ color: taupe }}>{u.email ?? '—'}</div>
                    </td>
                    <td className="px-3 py-2 capitalize">{u.signup_source || t('founderLiveUsers.direct')}</td>
                    <td className="px-3 py-2">{u.is_therapist ? t('founderLiveUsers.therapistLabel') : t('founderLiveUsers.client')}</td>
                    <td className="px-3 py-2">{formatRegion(u.country)}</td>
                    <td className="px-3 py-2">{u.therapist_connected ? t('founderLiveUsers.connected') : '—'}</td>
                    <td className="px-3 py-2">{u.check_ins}</td>
                    <td className="px-3 py-2">{u.reflections}</td>
                    <td className="px-3 py-2">{u.ai_chats}</td>
                    <td className="px-3 py-2">{u.current_streak ?? 0}</td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full"
                          style={{ background: online ? 'hsl(var(--sage))' : taupeBorder }}
                        />
                        {online ? t('founderLiveUsers.online') : relativeLastActive(u.last_active_at, t)}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-[13px]" style={{ color: taupe }}>
                      {exactStamp(u.last_active_at)}
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-3 py-6 text-center text-sm" style={{ color: taupe }}>
                    {t('founderLiveUsers.noUsersMatch')}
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
