import { useEffect, useState } from 'react';
import { Download, Receipt } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/BrandLoader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BillingDetailsCard } from './BillingDetailsCard';
import { CardPaymentsCard } from './settings/CardPaymentsCard';
import { billingProfileRows, type BillingProfile } from '@/lib/billingProfile';
import { generateSuperbillPdf } from '@/lib/generateSuperbillPdf';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

type Charge = Pick<Database['public']['Tables']['session_charges']['Row'], 'id' | 'client_id' | 'session_date' | 'amount' | 'currency' | 'paid_status' | 'cpt_code' | 'diagnosis_code'>;

export function TherapistBillingHub() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [charges, setCharges] = useState<Charge[]>([]);
  const [billing, setBilling] = useState<BillingProfile | null>(null);
  const [selected, setSelected] = useState('sample');
  const [clientName, setClientName] = useState('');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [revision, setRevision] = useState(0);
  const charge = charges.find(item => item.id === selected);
  const rows = billingProfileRows(billing);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      supabase.from('session_charges').select('id, client_id, session_date, amount, currency, paid_status, cpt_code, diagnosis_code').eq('therapist_id', user.id).order('session_date', { ascending: false }).limit(50),
      supabase.from('therapist_billing_profiles').select('practice_name, npi, license_number, license_state, taxonomy_code, practice_address, practice_phone').eq('therapist_id', user.id).maybeSingle(),
    ]).then(([sessions, details]) => {
      if (!active) return;
      setCharges(sessions.data ?? []);
      setBilling(details.data);
      setFailed(Boolean(sessions.error || details.error));
      setLoading(false);
    }).catch(() => { if (active) { setFailed(true); setLoading(false); } });
    return () => { active = false; };
  }, [user, revision]);

  useEffect(() => {
    setClientName('');
    if (!charge?.client_id) return;
    let active = true;
    supabase.from('profiles').select('nickname').eq('id', charge.client_id).maybeSingle().then(({ data }) => {
      if (active && data) setClientName(data.nickname || '');
    });
    return () => { active = false; };
  }, [charge?.client_id]);

  const download = async () => {
    setDownloading(true);
    try {
      await generateSuperbillPdf({
        therapistName: billing?.practice_name || 'Practitioner name not provided',
        clientName: charge ? clientName || 'Client name not provided' : 'Example client — not a real session',
        sessionDate: charge?.session_date || new Date().toISOString().slice(0, 10),
        amount: charge?.amount ?? 0,
        currency: charge?.currency || 'gbp',
        cptCode: charge?.cpt_code ?? null,
        diagnosisCode: charge?.diagnosis_code ?? null,
        paidStatus: charge?.paid_status || 'Example only — not proof of payment',
        practitionerRows: rows,
        copy: {
          title: charge ? 'Theralink superbill / session receipt' : 'SAMPLE SUPERBILL — NOT FOR CLAIMS',
          generatedOn: date => `Prepared ${date}`,
          therapist: 'Practitioner', client: 'Client', sessionDate: 'Session date',
          cptCode: 'Procedure (CPT)', diagnosisCode: 'Diagnosis (ICD)', amount: 'Session fee', paymentStatus: 'Payment status',
          disclaimer: charge
            ? 'This document records the session charge and its payment status. It is not an insurance claim or a guarantee of reimbursement. The practitioner supplies applicable clinical codes; contact your insurer about eligibility and required information.'
            : 'Sample only. No therapy, diagnosis or payment is recorded by this example. Do not submit it to an insurer.',
        },
      });
    } catch { toast({ title: "Couldn't download the superbill", description: 'Please try again.', variant: 'destructive' }); }
    finally { setDownloading(false); }
  };

  if (!user) return null;
  return (
    <div className="space-y-8" data-tour="therapist-billing-hub">
      <section aria-labelledby="card-payments-title" className="space-y-3 border-b border-border pb-6">
        <h3 id="card-payments-title" className="text-base font-semibold">Session card payments</h3>
        <CardPaymentsCard />
      </section>
      <section aria-labelledby="superbill-title" className="space-y-5 border-b border-border pb-6">
        <div>
          <h3 id="superbill-title" className="flex items-center gap-2 text-base font-semibold"><Receipt className="h-5 w-5 text-primary" aria-hidden="true" /> Superbills &amp; session receipts</h3>
          <p className="mt-2 text-sm text-muted-foreground">A superbill is an itemised therapy receipt a client may send to their insurer. It does not submit a claim or guarantee repayment. US insurers may require an NPI and clinical codes; requirements elsewhere vary.</p>
        </div>
        {loading ? <BrandLoader /> : failed ? (
          <div role="alert" className="space-y-2"><p>We couldn't load your receipts or billing details.</p><Button variant="outline" onClick={() => { setLoading(true); setRevision(value => value + 1); }}>Retry</Button></div>
        ) : (
          <>
            <Select value={selected} onValueChange={setSelected}>
              <SelectTrigger aria-label="Session to preview"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sample">Sample superbill (not for claims)</SelectItem>
                {charges.map(item => <SelectItem key={item.id} value={item.id}>{item.session_date} · {item.amount.toFixed(2)} {item.currency.toUpperCase()} · {item.paid_status}</SelectItem>)}
              </SelectContent>
            </Select>
            {charges.length === 0 && <p className="text-sm text-muted-foreground">No session charges yet. Log a session charge in a client's workspace. Their receipt will appear under My therapist → Session receipts.</p>}
            <div className="border border-border rounded-lg p-5 space-y-5 bg-card" aria-label="Superbill preview">
              <div><p className="text-xs font-semibold text-primary">{charge ? 'SESSION RECEIPT' : 'SAMPLE ONLY · NOT FOR CLAIMS'}</p><h4 className="mt-1 text-lg font-semibold">Theralink superbill</h4></div>
              <dl className="space-y-3 text-sm">
                {[
                  ['Practitioner', billing?.practice_name || 'Not provided'],
                  ...rows.filter(([label]) => label !== 'Practice'),
                  ['Client', charge ? clientName || 'Client name not provided' : 'Example client'],
                  ['Session date', charge?.session_date || 'Example date'],
                  ['Session fee', charge ? `${charge.amount.toFixed(2)} ${charge.currency.toUpperCase()}` : 'Example only'],
                  ['Payment status', charge?.paid_status || 'No payment recorded'],
                  ['Procedure code (CPT)', charge?.cpt_code || 'Not provided'],
                  ['Diagnosis code (ICD)', charge?.diagnosis_code || 'Not provided'],
                ].map(([label, value]) => <div key={label} className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-1 sm:gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="break-words font-medium">{value}</dd></div>)}
              </dl>
              <p className="text-xs text-muted-foreground">Clinical codes are supplied by the practitioner, never generated from app activity. Client display names may not be legal names; check all names and insurer requirements before submitting a receipt.</p>
            </div>
            <Button variant="outline" onClick={download} disabled={downloading} className="gap-2">{downloading ? <BrandLoader className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}{charge ? 'Download superbill' : 'Download sample PDF'}</Button>
          </>
        )}
      </section>
      <BillingDetailsCard therapistId={user.id} onSaved={() => setRevision(value => value + 1)} />
    </div>
  );
}