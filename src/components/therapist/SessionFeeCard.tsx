import { useEffect, useState } from 'react';
import { Banknote } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { SESSION_FEE_CURRENCIES, formatSessionFee, parseSessionFeeInput } from '@/lib/sessionFee';

/**
 * The therapist's one session fee. Saved: every client pays it by card before
 * a time is booked. Empty: sessions are free.
 */
export function SessionFeeCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { fee, loading, failed, reload } = useSavedSessionFee(user?.id);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<string>('gbp');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fills the form once the saved fee arrives
    setAmount(fee ? String(fee.amount) : '');
    if (fee) setCurrency(fee.currency);
  }, [fee]);

  const save = async () => {
    if (!user) return;
    const parsed = parseSessionFeeInput(amount);
    if (parsed === 'invalid') {
      toast({ title: 'Enter a fee between 1 and 10,000, or leave it empty for free sessions', variant: 'destructive' });
      return;
    }
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- table added after the generated types
    const table = (supabase as any).from('therapist_session_fees');
    const { error } = parsed === null
      ? await table.delete().eq('therapist_id', user.id)
      : await table.upsert({ therapist_id: user.id, amount: parsed, currency, updated_at: new Date().toISOString() }, { onConflict: 'therapist_id' });
    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save your session fee", description: 'Nothing changed. Please try again.', variant: 'destructive' });
      return;
    }
    toast({ title: parsed === null ? 'Session fee removed. Your sessions are free to book.' : 'Session fee saved' });
    await reload();
  };

  return (
    <section aria-labelledby="session-fee-heading" className="rounded-2xl border border-card-border bg-card p-5">
      <div className="flex items-start gap-3">
        <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h4 id="session-fee-heading" className="text-[15px] font-semibold text-foreground">Your session fee</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            Clients pay this by card before a session is booked, and it goes straight to your Stripe account. Leave it empty to offer free sessions.
          </p>
          {failed ? (
            <p role="alert" className="mt-3 text-sm text-destructive">We couldn't load your fee. <button type="button" className="underline" onClick={() => void reload()}>Try again</button></p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <div>
                  <Label htmlFor="saved-session-fee" className="text-xs">Fee per session</Label>
                  <Input id="saved-session-fee" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 60" className="mt-1 h-11 w-32" disabled={loading} />
                </div>
                <Select value={currency} onValueChange={setCurrency} disabled={loading}>
                  <SelectTrigger className="h-11 w-24" aria-label="Fee currency"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SESSION_FEE_CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c.toUpperCase()}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button onClick={() => void save()} disabled={saving || loading} className="h-11">{saving ? 'Saving…' : 'Save fee'}</Button>
              </div>
              <p role="status" className="mt-3 text-sm font-medium text-foreground">
                {loading ? '' : fee ? `Clients pay ${formatSessionFee(fee)} before each booking.` : 'No fee saved. Clients book your sessions for free.'}
              </p>
              {fee && <p className="mt-1 text-xs text-muted-foreground">Card payments must be set up below, or clients won't be able to book.</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
