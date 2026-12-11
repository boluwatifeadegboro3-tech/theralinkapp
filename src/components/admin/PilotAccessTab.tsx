import { useCallback, useEffect, useState } from 'react';
import { addMonths } from 'date-fns';
import { Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import { format } from '@/lib/dateFormat';

interface Row {
  therapist_id: string;
  name: string | null;
  email: string | null;
  tier: string;
  pilot_tier: string | null;
  pilot_ends_at: string | null;
  pilot_note: string | null;
}

const ymd = (d: Date) => format(d, 'yyyy-MM-dd');
const planLabel = (tier: string) => ({ free: 'Free', starter: 'Starter', pro: 'Pro', enterprise: 'Enterprise' } as Record<string, string>)[tier] ?? tier;

/**
 * Admin: give pilot therapists a paid plan free until a date (default Pro for
 * 3 months). Applied by admin_set_pilot_access, honoured by the subscription check.
 */
export function PilotAccessTab() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [until, setUntil] = useState(ymd(addMonths(new Date(), 3)));
  const [tier, setTier] = useState<'pro' | 'starter'>('pro');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await (supabase as any).rpc('admin_list_pilot_therapists');
    if (error) {
      toast({ title: "Pilot access couldn't load", description: error.message, variant: 'destructive' });
      setRows([]);
      return;
    }
    setRows((data as Row[]) ?? []);
  }, [toast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; state is set after the awaited call
    void load();
  }, [load]);

  const save = async (row: Row, endsAt: string | null) => {
    setBusy(row.therapist_id);
    const { error } = await (supabase as any).rpc('admin_set_pilot_access', {
      p_therapist_id: row.therapist_id,
      p_ends_at: endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : null,
      p_tier: tier,
      p_note: note.trim() || null,
    });
    setBusy(null);
    if (error) {
      toast({ title: "Couldn't update pilot access", description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: endsAt ? `${row.name ?? 'Therapist'} has ${planLabel(tier)} until ${format(new Date(endsAt), 'd MMM yyyy')}` : `Pilot ended for ${row.name ?? 'therapist'}` });
    setEditing(null);
    setNote('');
    void load();
  };

  if (!rows) return <div className="flex justify-center py-12"><BrandLoader /></div>;

  const q = search.trim().toLowerCase();
  const shown = rows.filter((r) => !q || (r.name ?? '').toLowerCase().includes(q) || (r.email ?? '').toLowerCase().includes(q));
  const active = (r: Row) => !!r.pilot_ends_at && new Date(r.pilot_ends_at) > new Date();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[22px] text-foreground">Pilot access</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">Give a therapist a paid plan free until a date. They go back to their own plan afterwards and are never charged for the pilot.</p>
      </div>

      <div className="flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-3">
        <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <label htmlFor="pilot-search" className="sr-only">Search therapists</label>
        <input id="pilot-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className="h-full w-full bg-transparent text-sm focus:outline-none" />
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">No therapists found.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {shown.map((r) => (
            <li key={r.therapist_id} className="px-4 py-3.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-foreground">{r.name ?? 'Unnamed therapist'}</p>
                  <p className="truncate text-[12.5px] text-muted-foreground">{r.email}</p>
                </div>
                {active(r) ? (
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[12px] font-semibold text-primary">
                    Pilot {planLabel(r.pilot_tier ?? 'pro')} until {format(new Date(r.pilot_ends_at!), 'd MMM yyyy')}
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[12px] text-muted-foreground">{planLabel(r.tier)}</span>
                )}
                <button
                  type="button"
                  onClick={() => { setEditing(editing === r.therapist_id ? null : r.therapist_id); setTier((r.pilot_tier as 'pro' | 'starter') ?? 'pro'); setUntil(r.pilot_ends_at && active(r) ? ymd(new Date(r.pilot_ends_at)) : ymd(addMonths(new Date(), 3))); setNote(r.pilot_note ?? ''); }}
                  aria-expanded={editing === r.therapist_id}
                  className="h-9 rounded-full border border-border px-3.5 text-[13px] font-semibold text-foreground hover:bg-muted"
                >
                  {active(r) ? 'Change' : 'Give pilot access'}
                </button>
                {active(r) && (
                  <button type="button" disabled={busy === r.therapist_id} onClick={() => { if (window.confirm(`End the pilot for ${r.name ?? 'this therapist'}? They go back to their own plan now.`)) void save(r, null); }} className="h-9 rounded-full px-3 text-[13px] font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50">
                    End pilot
                  </button>
                )}
              </div>
              {editing === r.therapist_id && (
                <form className="mt-3 grid gap-3 rounded-xl bg-muted/40 p-3 sm:grid-cols-[auto_auto_1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); void save(r, until); }}>
                  <label className="text-[12.5px] font-medium text-foreground">Plan
                    <select value={tier} onChange={(e) => setTier(e.target.value as 'pro' | 'starter')} className="mt-1 block h-10 w-full rounded-lg border border-border bg-card px-2 text-sm">
                      <option value="pro">Pro (no client limit)</option>
                      <option value="starter">Starter (10 clients)</option>
                    </select>
                  </label>
                  <label className="text-[12.5px] font-medium text-foreground">Free until
                    <input type="date" required min={ymd(new Date())} value={until} onChange={(e) => setUntil(e.target.value)} className="mt-1 block h-10 w-full rounded-lg border border-border bg-card px-2 text-sm" />
                  </label>
                  <label className="text-[12.5px] font-medium text-foreground">Note (optional)
                    <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="e.g. Pilot cohort 1" className="mt-1 block h-10 w-full rounded-lg border border-border bg-card px-2 text-sm" />
                  </label>
                  <button type="submit" disabled={busy === r.therapist_id} className="h-10 rounded-full bg-forest px-4 text-[13.5px] font-semibold text-forest-foreground disabled:opacity-50">
                    {busy === r.therapist_id ? 'Saving…' : 'Save'}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
