import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Banknote, Check } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { formatSessionFee, parseSessionFeeInput } from '@/lib/sessionFee';
import { feeCurrencyOptions } from '@/lib/currencyUtils';
import { useSay } from '@/i18n/plain';

type SavedFee = ReturnType<typeof useSavedSessionFee>;

/** Saves the therapist's one session fee; an empty amount makes sessions free. */
export function useSaveSessionFee(reload: SavedFee['reload']) {
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const save = async (input: string, currency: string): Promise<boolean> => {
    if (!user) return false;
    const parsed = parseSessionFeeInput(input);
    if (parsed === 'invalid') {
      toast({ title: say('Enter a fee above 0'), variant: 'destructive' });
      return false;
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
      return false;
    }
    toast({ title: parsed === null ? say('Sessions are now free to book') : say('Session fee saved') });
    await reload();
    return true;
  };
  return { save, saving };
}

/**
 * The session fee, shown and changed the same way in Billing and in Profile.
 * Both read and write the one saved fee, so the two can never differ.
 */
export function SessionFeeRow({ saved, className }: { saved: SavedFee; className?: string }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { fee, loading, failed, reload } = saved;
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<string>('gbp');
  const { save, saving } = useSaveSessionFee(reload);

  const startEditing = () => {
    setAmount(fee ? String(fee.amount) : '');
    setCurrency(fee?.currency ?? 'gbp');
    setEditing(true);
  };
  const submit = async () => { if (await save(amount.trim() || 'x', currency)) setEditing(false); };

  return (
    <div className={className}>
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
            <SelectTrigger className="h-11 w-36" aria-label={say('Fee currency')}><SelectValue /></SelectTrigger>
            <SelectContent>
              {feeCurrencyOptions(t, currency).map(({ code, label }) => <SelectItem key={code} value={code}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={() => void submit()} disabled={saving} className="h-11 rounded-full">{saving ? say('Saving…') : say('Save fee')}</Button>
          <Button variant="ghost" onClick={() => setEditing(false)} disabled={saving} className="h-11 rounded-full">{say('Cancel')}</Button>
        </div>
      )}
    </div>
  );
}
