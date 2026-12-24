import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { BillingProfile, EMPTY_BILLING_PROFILE, isValidNpi } from '@/lib/billingProfile';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';

const FIELDS: Array<{ key: keyof BillingProfile; label: string; hint?: string }> = [
  { key: 'practice_name', label: 'Practice or legal name' },
  { key: 'npi', label: 'NPI (US only)', hint: '10 digits' },
  { key: 'license_number', label: 'Registration number' },
  { key: 'license_state', label: 'Registration region' },
  { key: 'taxonomy_code', label: 'Taxonomy code (US only)' },
  { key: 'practice_address', label: 'Practice address' },
  { key: 'practice_phone', label: 'Practice phone' },
];

/** Therapist's own details printed on every client insurance receipt. */
export function BillingDetailsCard({ therapistId, onSaved }: { therapistId: string; onSaved?: () => void }) {
  const say = useSay();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<BillingProfile>(EMPTY_BILLING_PROFILE);
  const [saving, setSaving] = useState(false);

  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('therapist_billing_profiles' as any)
        .select('practice_name, npi, license_number, license_state, taxonomy_code, practice_address, practice_phone')
        .eq('therapist_id', therapistId)
        .maybeSingle();
      setLoadFailed(!!error);
      if (data) setForm(data as unknown as BillingProfile);
    })();
  }, [therapistId, attempt, setLoadFailed]);

  const npiOk = isValidNpi(form.npi ?? '');

  const save = async () => {
    if (!npiOk) return;
    setSaving(true);
    const clean = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : null]),
    );
    const { error } = await supabase
      .from('therapist_billing_profiles' as any)
      .upsert({ therapist_id: therapistId, ...clean }, { onConflict: 'therapist_id' });
    setSaving(false);
    toast(error
      ? { title: say("Couldn't save"), description: say('Please try again.'), variant: 'destructive' }
      : { title: say('Receipt details saved'), description: say('They now appear on every receipt your clients download.') });
    if (!error) { setOpen(false); onSaved?.(); }
  };

  return (
    <section aria-labelledby="billing-details-title" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 id="billing-details-title" className="text-sm font-semibold flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" aria-hidden="true" /> {say('Your receipt details')}
        </h3>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? say('Close') : say('Edit')}
        </Button>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">
          {say('Insurers usually need these on a receipt before they repay your client. Shared only with clients you have logged a charge for.')}
        </p>
        {loadFailed ? <LoadFailed onRetry={retry} className="mt-3" /> : <>
        <dl className="mt-3 space-y-2 text-sm">
          {FIELDS.map(field => <div key={field.key} className="grid gap-1 sm:grid-cols-2"><dt className="text-muted-foreground">{say(field.label)}</dt><dd className="whitespace-pre-wrap break-words">{form[field.key] || say('Not provided')}</dd></div>)}
        </dl>
        {open && (
          <div className="mt-3 space-y-3">
            {FIELDS.map((f) => (
              <div key={f.key} className="space-y-1">
                <Label htmlFor={`bill-${f.key}`} className="text-xs">{say(f.label)}</Label>
                <Input
                  id={`bill-${f.key}`}
                  value={form[f.key] ?? ''}
                  maxLength={200}
                  inputMode={f.key === 'npi' ? 'numeric' : undefined}
                  aria-invalid={f.key === 'npi' && !npiOk}
                  aria-describedby={f.key === 'npi' && !npiOk ? 'bill-npi-error' : undefined}
                  onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                />
                {f.key === 'npi' && !npiOk && (
                  <p id="bill-npi-error" className="text-xs text-destructive">{say('An NPI is 10 digits.')}</p>
                )}
              </div>
            ))}
            <Button size="sm" onClick={save} disabled={saving || !npiOk}>{saving ? say('Saving…') : say('Save details')}</Button>
          </div>
        )}
        </>}
      </div>
    </section>
  );
}
