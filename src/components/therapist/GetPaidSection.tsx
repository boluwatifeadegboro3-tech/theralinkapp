import { useState } from 'react';
import { Banknote, Check, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { SESSION_FEE_CURRENCIES, formatSessionFee, parseSessionFeeInput } from '@/lib/sessionFee';
import { CardPaymentsCard } from './settings/CardPaymentsCard';
import { useSay } from '@/i18n/plain';

/**
 * Get paid: one card with the two things that let clients pay (the session
 * fee and Stripe card payments), and a folded way to offer free sessions.
 * Saved fee: every client pays it by card before a time is booked.
 */
export function GetPaidSection() {
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const { fee, loading, failed, reload } = useSavedSessionFee(user?.id);
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<string>('gbp');
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setAmount(fee ? String(fee.amount) : '');
    setCurrency(fee?.currency ?? 'gbp');
    setEditing(true);
  };

  const save = async (input: string) => {
    if (!user) return;
    const parsed = parseSessionFeeInput(input);
    if (parsed === 'invalid') {
      toast({ title: say('Enter a fee above 0'), variant: 'destructive' });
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
      toast({ title: say("Couldn't save your session fee"), description: say('Nothing changed. Please try again.'), variant: 'destructive' });
      return;
    }
    toast({ title: parsed === null ? say('Sessions are now free to book') : say('Session fee saved') });
    setEditing(false);
    await reload();
  };

  return (
    <section aria-labelledby="get-paid-title" className="space-y-3">
      <div className="px-1">
        <h2 id="get-paid-title" className="font-display text-[22px] leading-tight text-foreground">{say('Get paid')}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{say('Clients pay when they book. Money goes to your bank through Stripe.')}</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${fee ? 'bg-forest text-forest-foreground' : 'bg-sage-pale text-forest'}`}
            >
              {fee ? <Check className="h-4 w-4" /> : <Banknote className="h-4 w-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold text-foreground">{say('Session fee')}</h3>
              <p role="status" className="text-[13px] text-muted-foreground">
                {failed ? say("We couldn't load your fee.") : loading ? '' : fee ? say('{{formatSessionFee}} per session', { formatSessionFee: formatSessionFee(fee) }) : say('Not set · sessions are free')}
              </p>
            </div>
            {failed ? (
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => void reload()}>{say('Try again')}</Button>
            ) : !editing && (
              <Button
                variant={fee ? 'ghost' : 'default'}
                size="sm"
                className="rounded-full font-semibold"
                disabled={loading}
                onClick={startEditing}
              >
                {fee ? say('Change') : say('Set fee')}
              </Button>
            )}
          </div>
          {editing && (
            <div className="mt-4 flex flex-wrap items-end gap-2 pl-12">
              <div>
                <Label htmlFor="saved-session-fee" className="text-xs">{say('Fee per session')}</Label>
                <Input id="saved-session-fee" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 60" className="mt-1 h-11 w-28" />
              </div>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-11 w-24" aria-label={say('Fee currency')}><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Array.from(new Set<string>([...SESSION_FEE_CURRENCIES, currency])).map((c) => <SelectItem key={c} value={c}>{c.toUpperCase()}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={() => void save(amount.trim() || 'x')} disabled={saving} className="h-11 rounded-full">{saving ? say('Saving…') : say('Save fee')}</Button>
              <Button variant="ghost" onClick={() => setEditing(false)} disabled={saving} className="h-11 rounded-full">{say('Cancel')}</Button>
            </div>
          )}
        </div>
        <div className="border-t border-border/60 px-4 py-4">
          <CardPaymentsCard variant="row" />
        </div>
      </div>
      {fee && (
        <p className="px-1 text-[12.5px] text-muted-foreground">
          {fee.chargeable === false
            ? say('Clients book for free until card payments are set up. Then they pay this fee by card when they book.')
            : say('Clients pay this fee by card when they book.')}
        </p>
      )}

      <Collapsible className="rounded-2xl border border-border/70 bg-card">
        <CollapsibleTrigger className="group flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl">
          {say('Offer free sessions instead')}
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          {fee ? (
            <div className="space-y-3">
              <p className="text-[13.5px] text-muted-foreground">{say('Remove your fee and clients book your sessions for free. You can add a fee again at any time.')}</p>
              <Button variant="outline" className="rounded-full" disabled={saving} onClick={() => void save('')}>{say('Make sessions free')}</Button>
            </div>
          ) : (
            <p className="text-[13.5px] text-muted-foreground">{say('Your sessions are free to book now. Set a fee above to charge for them.')}</p>
          )}
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
