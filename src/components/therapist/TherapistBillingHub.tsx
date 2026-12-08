import { type ReactNode, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TherapistSubscriptionCard } from './TherapistSubscriptionCard';
import { Download, Receipt, RefreshCw } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/BrandLoader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BillingDetailsCard } from './BillingDetailsCard';
import { CardPaymentsCard } from './settings/CardPaymentsCard';
import { SessionFeeCard } from './SessionFeeCard';
import { billingProfileRows, type BillingProfile } from '@/lib/billingProfile';
import { generateSuperbillPdf } from '@/lib/generateSuperbillPdf';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';
import { readFunctionError } from '@/lib/functionError';

type Charge = Pick<Database['public']['Tables']['session_charges']['Row'], 'id' | 'client_id' | 'session_date' | 'amount' | 'currency' | 'paid_status' | 'cpt_code' | 'diagnosis_code' | 'paid_via' | 'paid_at' | 'stripe_checkout_session_id'>;

export function TherapistBillingHub({ planExtras }: { planExtras?: ReactNode } = {}) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const billingTabs = ['getting-paid', 'payments', 'superbills', 'your-plan'];
  const aliases: Record<string, string> = { subscription: 'your-plan', plan: 'your-plan', receipts: 'superbills', 'card-payments': 'getting-paid', 'session-payments': 'payments', 'billing-details': 'superbills' };
  const requested = searchParams.get('billingTab') || searchParams.get('section') || searchParams.get('tab') || '';
  const resolved = aliases[requested] || requested;
  const tab = billingTabs.includes(resolved) ? resolved : 'getting-paid';
  const selectTab = (value: string) => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      next.set('billingTab', value);
      return next;
    });
  };
  const { toast } = useToast();
  const [charges, setCharges] = useState<Charge[]>([]);
  const [billing, setBilling] = useState<BillingProfile | null>(null);
  const [selected, setSelected] = useState('sample');
  const [clientName, setClientName] = useState('');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [revision, setRevision] = useState(0);
  const [checkingCharge, setCheckingCharge] = useState<string | null>(null);
  const charge = charges.find(item => item.id === selected);
  const rows = billingProfileRows(billing);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      supabase.from('session_charges').select('id, client_id, session_date, amount, currency, paid_status, cpt_code, diagnosis_code, paid_via, paid_at, stripe_checkout_session_id').eq('therapist_id', user.id).order('session_date', { ascending: false }).limit(50),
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
    const refresh = () => setRevision(value => value + 1);
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  const verifyCharge = async (id: string) => {
    setCheckingCharge(id);
    try {
      const { data, error } = await supabase.functions.invoke('pay-session-charge', { body: { action: 'verify', charge_id: id } });
      if (error) {
        const details = await readFunctionError(error, data);
        throw new Error(typeof details?.error === 'string' ? details.error : 'Please try again.');
      }
      toast({ title: data?.paid ? 'Payment confirmed' : 'Payment not received yet' });
      setRevision(value => value + 1);
    } catch (error) {
      toast({ title: "Couldn't check payment", description: error instanceof Error ? error.message : 'Please try again.', variant: 'destructive' });
    } finally { setCheckingCharge(null); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clears the previous charge's name before fetching this one's from the server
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
    <Tabs value={tab} onValueChange={selectTab} className="min-w-0 space-y-6" data-tour="therapist-billing-hub">
      <div className="max-w-full overflow-x-auto pb-1">
        <TabsList aria-label="Billing sections" className="w-max justify-start">
          <TabsTrigger value="getting-paid">Getting paid</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="superbills">Superbills</TabsTrigger>
          <TabsTrigger value="your-plan">Your plan</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="getting-paid" forceMount hidden={tab !== 'getting-paid'} className="space-y-6">
        <p className="text-sm text-muted-foreground">Save your session fee, then set up card payments so clients can pay you.</p>
      <section aria-labelledby="card-payments-title" className="space-y-5">
        <h3 id="card-payments-title" className="text-base font-semibold">Session card payments</h3>
        <ol className="space-y-6">
          <li className="space-y-3"><p className="text-sm font-medium">1 Save your fee</p><SessionFeeCard /></li>
          <li className="space-y-3"><p className="text-sm font-medium">2 Set up card payments</p><CardPaymentsCard /></li>
        </ol>
      </section>
      </TabsContent>
      <TabsContent value="payments" forceMount hidden={tab !== 'payments'} className="space-y-6">
        <p className="text-sm text-muted-foreground">Review received and outstanding session payments and check their status.</p>
      <section aria-labelledby="session-payments-title" className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="session-payments-title" className="text-base font-semibold">Session payments</h3>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setRevision(value => value + 1)} disabled={loading}><RefreshCw className="h-4 w-4" aria-hidden="true" />Refresh payments</Button>
        </div>
        {loading ? <BrandLoader /> : failed ? <p role="alert">We couldn't load your session payments. Please refresh.</p> : charges.length === 0 ? <p className="text-sm text-muted-foreground">No session payments yet. They appear here after a client pays for a booking.</p> : (
          <ul className="divide-y divide-border" aria-label="Session payment records">
            {charges.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="space-y-1"><p className="text-sm font-medium">{item.session_date} · {item.amount.toFixed(2)} {item.currency.toUpperCase()}</p><p className="text-xs text-muted-foreground capitalize">{item.paid_status}{item.paid_via ? ` · ${item.paid_via === 'card' ? 'Stripe card' : 'Recorded manually'}` : ''}{item.paid_at ? ` · ${new Date(item.paid_at).toLocaleDateString()}` : ''}</p></div>
              <div className="flex flex-wrap gap-2">
                {item.paid_status === 'unpaid' && item.stripe_checkout_session_id && <Button variant="outline" size="sm" disabled={checkingCharge !== null} onClick={() => verifyCharge(item.id)}>{checkingCharge === item.id ? 'Checking…' : 'Check card payment'}</Button>}
                <Button variant="ghost" size="sm" onClick={() => { setSelected(item.id); selectTab('superbills'); }}>View receipt</Button>
              </div>
            </li>)}
          </ul>
        )}
      </section>
      </TabsContent>
      <TabsContent value="superbills" forceMount hidden={tab !== 'superbills'} className="space-y-6">
        <p className="text-sm text-muted-foreground">Pick a session, review its superbill, then download it to share with your client.</p>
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
      </TabsContent>
      <TabsContent value="your-plan" forceMount hidden={tab !== 'your-plan'} className="space-y-6">
        <p className="text-sm text-muted-foreground">Review your Theralink subscription, client allowance and plan options.</p>
        <TherapistSubscriptionCard />
        {planExtras}
      </TabsContent>
    </Tabs>
  );
}