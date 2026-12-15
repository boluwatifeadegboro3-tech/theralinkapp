import { type ReactNode, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TherapistSubscriptionCard } from './TherapistSubscriptionCard';
import { Download, RefreshCw } from 'lucide-react';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import workspacePhoto from '@/assets/therapist-workspace-hero.webp';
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

export function TherapistBillingHub({ planExtras, planPill }: { planExtras?: ReactNode; planPill?: ReactNode } = {}) {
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
  const [names, setNames] = useState<Record<string, string>>({});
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

  // Client display names for the payment list (one read per distinct client).
  useEffect(() => {
    const ids = [...new Set(charges.map(item => item.client_id).filter((id): id is string => !!id))];
    if (ids.length === 0) return;
    let active = true;
    Promise.all(ids.map(id => supabase.from('profiles').select('nickname').eq('id', id).maybeSingle().then(({ data }) => [id, data?.nickname || ''] as const)))
      .then(pairs => { if (active) setNames(Object.fromEntries(pairs.filter(([, name]) => name))); })
      .catch(() => { /* names are optional */ });
    return () => { active = false; };
  }, [charges]);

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

  const money = (amount: number, currency: string) => {
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.toUpperCase() }).format(amount); }
    catch { return `${amount.toFixed(2)} ${currency.toUpperCase()}`; }
  };
  const niceDate = (value: string) => {
    const d = new Date(`${value}T12:00:00`);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const monthKey = new Date().toISOString().slice(0, 7);
  const currencyOf = charges[0]?.currency || 'gbp';
  const sameCurrency = charges.every(item => item.currency === currencyOf);
  const receivedThisMonth = charges.filter(item => item.paid_status === 'paid' && (item.paid_at || item.session_date).slice(0, 7) === monthKey).reduce((sum, item) => sum + item.amount, 0);
  const waiting = charges.filter(item => item.paid_status === 'unpaid');
  const waitingTotal = waiting.reduce((sum, item) => sum + item.amount, 0);
  // NPI and taxonomy are US-only, so only the details every receipt needs count as missing.
  const missingDetails = [!billing?.practice_name, !billing?.license_number, !billing?.practice_address, Boolean(charge && !charge.cpt_code)].filter(Boolean).length;
  const receiptRows: [string, string][] = [
    ['Practitioner', billing?.practice_name || 'Not provided'],
    ...rows.filter(([label]) => label !== 'Practice'),
    ['Client', charge ? clientName || 'Client name not provided' : 'Example client'],
    ['Session', charge ? niceDate(charge.session_date) : 'Example date'],
    ['Fee', charge ? `${money(charge.amount, charge.currency)} · ${charge.paid_status}` : 'Example only'],
    ['Procedure code (CPT)', charge?.cpt_code || 'Not provided'],
    ['Diagnosis code (ICD)', charge?.diagnosis_code || 'Not provided'],
  ];
  const tabClass = 'rounded-[10px] px-0 py-2 text-[13.5px] font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm';
  const heading = (id: string, first: string, rest: string) => (
    <h2 id={id} className="px-1 font-display text-[22px] leading-tight text-foreground">{first} <span className="italic font-light">{rest}</span></h2>
  );

  return (
    <Tabs value={tab} onValueChange={selectTab} className="min-w-0 space-y-6" data-tour="therapist-billing-hub">
      <PhotoHeader
        image={workspacePhoto}
        title="Billing"
        subtitle="Get paid, track payments and send superbills."
        children={planPill}
      />
      <TabsList aria-label="Billing sections" className="grid h-auto w-full grid-cols-4 rounded-2xl bg-muted p-1">
        <TabsTrigger value="getting-paid" className={tabClass}>Get paid</TabsTrigger>
        <TabsTrigger value="payments" className={tabClass}>Payments</TabsTrigger>
        <TabsTrigger value="superbills" className={tabClass}>Superbills</TabsTrigger>
        <TabsTrigger value="your-plan" className={tabClass}>Plan</TabsTrigger>
      </TabsList>

      <TabsContent value="getting-paid" forceMount hidden={tab !== 'getting-paid'} className="mt-0 space-y-8">
        <section aria-labelledby="card-payments-title" className="space-y-3">
          {heading('card-payments-title', 'Get paid', 'in two steps')}
          <p className="px-1 text-[13px] text-muted-foreground">Clients pay when they book. Money goes straight to your bank through Stripe.</p>
          <ol className="space-y-5">
            <li className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
              <h3 className="flex items-center gap-3 text-[15px] font-semibold"><span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-[13px] text-forest">1</span>Save your fee</h3>
              <SessionFeeCard />
            </li>
            <li className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
              <h3 className="flex items-center gap-3 text-[15px] font-semibold"><span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-[13px] text-forest">2</span>Set up card payments</h3>
              <CardPaymentsCard />
            </li>
          </ol>
        </section>
      </TabsContent>

      <TabsContent value="payments" forceMount hidden={tab !== 'payments'} className="mt-0 space-y-6">
        {!loading && !failed && charges.length > 0 && sameCurrency && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/70 bg-card px-4 py-3"><p className="font-display text-[24px] text-foreground">{money(receivedThisMonth, currencyOf)}</p><p className="text-[12.5px] text-muted-foreground">Received this month</p></div>
            <div className="rounded-2xl border border-border/70 bg-card px-4 py-3"><p className="font-display text-[24px] text-foreground">{money(waitingTotal, currencyOf)}</p><p className="text-[12.5px] text-muted-foreground">Waiting · {waiting.length} {waiting.length === 1 ? 'session' : 'sessions'}</p></div>
          </div>
        )}
        <section aria-labelledby="session-payments-title" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            {heading('session-payments-title', 'Recent', 'payments')}
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setRevision(value => value + 1)} disabled={loading}><RefreshCw className="h-4 w-4" aria-hidden="true" />Refresh payments</Button>
          </div>
          {loading ? <BrandLoader /> : failed ? <p role="alert">We couldn't load your session payments. Please refresh.</p> : charges.length === 0 ? <p className="rounded-2xl border border-border/70 bg-card p-4 text-sm text-muted-foreground">No payments yet. They appear here after a client pays for a booking.</p> : (
            <ul className="overflow-hidden rounded-2xl border border-border/70 bg-card" aria-label="Session payment records">
              {charges.map(item => (
                <li key={item.id} className="space-y-2 border-b border-border/60 px-4 py-3.5 last:border-b-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold">{(item.client_id && names[item.client_id]) || 'Client'}</p>
                      <p className="text-[12.5px] text-muted-foreground">{niceDate(item.session_date)}{item.paid_via ? ` · ${item.paid_via === 'card' ? 'card' : 'recorded by you'}` : ''}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[14.5px] font-bold">{money(item.amount, item.currency)}</p>
                      <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11.5px] font-semibold capitalize ${item.paid_status === 'paid' ? 'bg-forest/10 text-forest' : 'bg-destructive/10 text-destructive'}`}>{item.paid_status}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.paid_status === 'unpaid' && item.stripe_checkout_session_id && <Button variant="outline" size="sm" className="rounded-full" disabled={checkingCharge !== null} onClick={() => verifyCharge(item.id)}>{checkingCharge === item.id ? 'Checking…' : 'Check card payment'}</Button>}
                    <Button variant="ghost" size="sm" className="rounded-full" onClick={() => { setSelected(item.id); selectTab('superbills'); }}>View receipt</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </TabsContent>

      <TabsContent value="superbills" forceMount hidden={tab !== 'superbills'} className="mt-0 space-y-8">
        <section aria-labelledby="superbill-title" className="space-y-3">
          {heading('superbill-title', 'Make a', 'superbill')}
          {loading ? <BrandLoader /> : failed ? (
            <div role="alert" className="space-y-2"><p>We couldn't load your receipts or billing details.</p><Button variant="outline" onClick={() => { setLoading(true); setRevision(value => value + 1); }}>Retry</Button></div>
          ) : (
            <>
              <Select value={selected} onValueChange={setSelected}>
                <SelectTrigger aria-label="Session to preview" className="h-12 rounded-2xl bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sample">Sample superbill (not for claims)</SelectItem>
                  {charges.map(item => <SelectItem key={item.id} value={item.id}>{[(item.client_id && names[item.client_id]) || null, niceDate(item.session_date), money(item.amount, item.currency), item.paid_status].filter(Boolean).join(' · ')}</SelectItem>)}
                </SelectContent>
              </Select>
              {charges.length === 0 && <p className="px-1 text-[13px] text-muted-foreground">No session charges yet. Log one in a client's workspace.</p>}
              <div className="rounded-2xl border border-border/70 bg-card p-4" aria-label="Superbill preview">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-forest">{charge ? 'Session receipt' : 'Sample only · not for claims'}</p>
                <h3 className="mt-1 font-display text-[20px]">Superbill</h3>
                <dl className="mt-2 text-[13.5px]">
                  {receiptRows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 border-t border-border/50 py-2 first:border-t-0">
                      <dt className="text-muted-foreground">{label}</dt><dd className="break-words text-right font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
                {missingDetails > 0 && (
                  <p className="mt-3 rounded-xl bg-destructive/5 px-3 py-2.5 text-[13px] text-foreground">
                    {missingDetails} receipt {missingDetails === 1 ? 'detail' : 'details'} missing. Add them under Receipt details below.
                  </p>
                )}
              </div>
              <Button onClick={download} disabled={downloading} className="h-12 w-full gap-2 rounded-full">{downloading ? <BrandLoader className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}{charge ? 'Download superbill' : 'Download sample PDF'}</Button>
              <p className="px-1 text-[12.5px] text-muted-foreground">A superbill is a receipt clients can send to their insurer. It isn't a claim. You add the clinical codes yourself; check names and insurer rules before sending.</p>
            </>
          )}
        </section>
        <section aria-labelledby="receipt-details-title" className="space-y-3">
          {heading('receipt-details-title', 'Receipt', 'details')}
          <div className="rounded-2xl border border-border/70 bg-card p-4"><BillingDetailsCard therapistId={user.id} onSaved={() => setRevision(value => value + 1)} /></div>
        </section>
      </TabsContent>

      <TabsContent value="your-plan" forceMount hidden={tab !== 'your-plan'} className="mt-0 space-y-6">
        <TherapistSubscriptionCard />
        {planExtras}
      </TabsContent>
    </Tabs>
  );
}
