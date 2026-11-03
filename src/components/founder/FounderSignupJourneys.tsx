import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const cream = '#FAF7F2';
const forest = '#2F4F3E';
const taupe = '#8A7F72';
const taupeBorder = '#E3DDD3';
const terracotta = '#B85A3E';
const sage = '#5C7E5C';

interface JourneyRow {
  user_id: string;
  name: string;
  email: string | null;
  signed_up_at: string | null;
  last_active_at: string | null;
  furthest_step: number;
  steps: boolean[];
}

interface JourneyData {
  generated_at: string;
  pre_signup: { window_days: number; signup_started: number; signup_completed: number; dropped_off: number };
  therapist_steps: string[];
  client_steps: string[];
  therapists: JourneyRow[];
  clients: JourneyRow[];
}

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Per-person signup drop-off: for every signed-up user, the furthest step
 * they reached from account creation through activation. Founder-only — the
 * real security boundary is the founder_signup_journeys RPC itself
 * (SECURITY DEFINER, checks has_role(admin) server-side).
 */
function JourneyTable({ title, rows, steps }: { title: string; rows: JourneyRow[]; steps: string[] }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(q) || (r.email ?? '').toLowerCase().includes(q));
  }, [rows, search]);

  const stalledCount = rows.filter((r) => r.furthest_step < steps.length).length;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between gap-4 mb-2">
        <h3 className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: taupe }}>
          {title} <span style={{ color: forest }}>({rows.length})</span>
        </h3>
        <p className="text-xs" style={{ color: taupe }}>
          {stalledCount} haven't reached "{steps[steps.length - 1]}" yet
        </p>
      </div>

      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: taupe }} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="w-full pl-9 pr-3 py-2 rounded-md text-sm bg-transparent outline-none"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        />
      </div>

      <div className="overflow-x-auto rounded-md" style={{ border: `1px solid ${taupeBorder}` }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: cream, color: taupe }} className="text-[10px] uppercase tracking-[0.12em]">
              {['Person', 'Signed up', 'Furthest step reached', 'Last active'].map((h) => (
                <th key={h} className="text-left font-medium px-3 py-2 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const reachedAll = r.furthest_step >= steps.length;
              return (
                <tr key={r.user_id} style={{ borderTop: `1px solid ${taupeBorder}`, color: forest }}>
                  <td className="px-3 py-2">
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs" style={{ color: taupe }}>{r.email ?? '—'}</div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-xs" style={{ color: taupe }}>{fmtDate(r.signed_up_at)}</td>
                  <td className="px-3 py-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium"
                      style={{ background: reachedAll ? `${sage}1A` : `${terracotta}1A`, color: reachedAll ? sage : terracotta }}
                    >
                      {r.furthest_step} / {steps.length} — {steps[r.furthest_step - 1]}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-xs" style={{ color: taupe }}>{fmtDate(r.last_active_at)}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-sm" style={{ color: taupe }}>No one matches.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FounderSignupJourneys() {
  const [data, setData] = useState<JourneyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error: rpcError } = await supabase.rpc('founder_signup_journeys' as any);
    if (rpcError) setError(rpcError.message);
    else setData(result as unknown as JourneyData);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void load();
  }, [load]);

  return (
    <div className="mb-10 rounded-md p-5" style={{ background: cream, border: `1px solid ${taupeBorder}` }}>
      <div className="flex items-center justify-between gap-4 mb-1">
        <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: taupe }}>
          Signup journeys — where people stopped
        </h2>
        <button
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>
      <p className="text-xs mb-5" style={{ color: taupe }}>
        Every person who created an account, and the furthest step they reached from signup through activation.
      </p>

      {error && <p className="text-sm mb-4" style={{ color: terracotta }}>{error}</p>}
      {loading && !data && <p className="text-sm" style={{ color: taupe }}>Loading…</p>}

      {data && (
        <>
          <div className="rounded-md px-4 py-3 mb-6" style={{ background: '#fff', border: `1px solid ${taupeBorder}` }}>
            <p className="text-xs" style={{ color: taupe }}>
              In the last {data.pre_signup.window_days} days, <strong style={{ color: forest }}>{data.pre_signup.signup_started}</strong> people
              started entering their email to sign up, and <strong style={{ color: forest }}>{data.pre_signup.signup_completed}</strong> finished
              creating an account — <strong style={{ color: terracotta }}>{data.pre_signup.dropped_off}</strong> dropped off before finishing.
              These visitors never created an account, so there's no name or email to show individually — only this count.
            </p>
          </div>

          <JourneyTable title="Therapists" rows={data.therapists} steps={data.therapist_steps} />
          <JourneyTable title="Clients" rows={data.clients} steps={data.client_steps} />
        </>
      )}
    </div>
  );
}
