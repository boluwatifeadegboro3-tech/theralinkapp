import { type ReactNode, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TherapistSubscriptionCard } from './TherapistSubscriptionCard';
import { ChevronDown, ChevronRight, Download, FileText, RefreshCw } from 'lucide-react';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import workspacePhoto from '@/assets/therapist-workspace-hero.webp';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/BrandLoader';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BillingDetailsCard } from './BillingDetailsCard';
import { GetPaidSection } from './GetPaidSection';
import { billingProfileRows, type BillingProfile } from '@/lib/billingProfile';
import { generateSuperbillPdf } from '@/lib/generateSuperbillPdf';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';
import { readFunctionError } from '@/lib/functionError';
import { dateLanguage } from '@/lib/dateFormat';
import { inEnglish, useSay } from '@/i18n/plain';
import { pdfSay } from '@/lib/pdfWords';

type Charge = Pick<Database['public']['Tables']['session_charges']['Row'], 'id' | 'client_id' | 'session_date' | 'amount' | 'currency' | 'paid_status' | 'cpt_code' | 'diagnosis_code' | 'paid_via' | 'paid_at' | 'stripe_checkout_session_id'>;

export function TherapistBillingHub({ planExtras, planPill }: { planExtras?: ReactNode; planPill?: ReactNode } = {}) {
  const say = useSay();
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
  const [receiptFor, setReceiptFor] = useState<string | null>(null);
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [checkingCharge, setCheckingCharge] = useState<string | null>(null);
  const receiptCharge = charges.find(item => item.id === receiptFor) ?? null;
  const rows = billingProfileRows(billing, say);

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
        throw new Error(typeof details?.error === 'string' ? details.error : say('Please try again.'));
      }
      toast({ title: data?.paid ? say('Payment confirmed') : say('Payment not received yet') });
      setRevision(value => value + 1);
    } catch (error) {
      toast({ title: say("Couldn't check payment"), description: error instanceof Error ? error.message : say('Please try again.'), variant: 'destructive' });
    } finally { setCheckingCharge(null); }
  };

  const clientNameOf = (item: Charge) => (item.client_id && names[item.client_id]) || '';
  const download = async (charge: Charge | null) => {
    setDownloading(charge?.id ?? 'sample');
    try {
      const print = pdfSay(say, inEnglish);
      await generateSuperbillPdf({
        therapistName: billing?.practice_name || print('Practitioner name not provided'),
        clientName: charge ? clientNameOf(charge) || print('Client name not provided') : print('Example client — not a real session'),
        sessionDate: charge?.session_date || new Date().toISOString().slice(0, 10),
        amount: charge?.amount ?? 0,
        currency: charge?.currency || 'gbp',
        cptCode: charge?.cpt_code ?? null,
        diagnosisCode: charge?.diagnosis_code ?? null,
        paidStatus: charge?.paid_status || print('Example only — not proof of payment'),
        practitionerRows: rows,
        copy: {
          title: charge ? print('Theralink superbill / session receipt') : print('SAMPLE SUPERBILL — NOT FOR CLAIMS'),
          generatedOn: date => print('Prepared {{date}}', { date }),
          therapist: print('Practitioner'), client: print('Client'), sessionDate: print('Session date'),
          cptCode: print('Procedure (CPT)'), diagnosisCode: print('Diagnosis (ICD)'), amount: print('Session fee'), paymentStatus: print('Payment status'),
          disclaimer: charge
            ? print('This document records the session charge and its payment status. It is not an insurance claim or a guarantee of reimbursement. The practitioner supplies applicable clinical codes; contact your insurer about eligibility and required information.')
            : print('Sample only. No therapy, diagnosis or payment is recorded by this example. Do not submit it to an insurer.'),
        },
      });
    } catch { toast({ title: say("Couldn't download the superbill"), description: say('Please try again.'), variant: 'destructive' }); }
    finally { setDownloading(null); }
  };

  if (!user) return null;

  const money = (amount: number, currency: string) => {
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.toUpperCase() }).format(amount); }
    catch { return `${amount.toFixed(2)} ${currency.toUpperCase()}`; }
  };
  const niceDate = (value: string) => {
    const d = new Date(`${value}T12:00:00`);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(dateLanguage(), { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const monthKey = new Date().toISOString().slice(0, 7);
  const currencyOf = charges[0]?.currency || 'gbp';
  const sameCurrency = charges.every(item => item.currency === currencyOf);
  const receivedThisMonth = charges.filter(item => item.paid_status === 'paid' && (item.paid_at || item.session_date).slice(0, 7) === monthKey).reduce((sum, item) => sum + item.amount, 0);
  const waiting = charges.filter(item => item.paid_status === 'unpaid');
  const waitingTotal = waiting.reduce((sum, item) => sum + item.amount, 0);
  // NPI and taxonomy are US-only, so only the details every receipt needs count as missing.
  const missingLabels = [
    !billing?.practice_name && say('practice name'),
    !billing?.license_number && say('registration number'),
    !billing?.practice_address && 'address',
  ].filter((x): x is string => !!x);
  const receiptRows = (charge: Charge | null): [string, string][] => [
    ['Practitioner', billing?.practice_name || say('Not provided')],
    ...rows.filter(([label]) => label !== 'Practice'),
    ['Client', charge ? clientNameOf(charge) || say('Client name not provided') : say('Example client')],
    ['Session', charge ? niceDate(charge.session_date) : say('Example date')],
    ['Fee', charge ? `${money(charge.amount, charge.currency)} · ${charge.paid_status}` : say('Example only')],
    ['Procedure code (CPT)', charge?.cpt_code || say('Not provided')],
    ['Diagnosis code (ICD)', charge?.diagnosis_code || say('Not provided')],
  ];
  const visibleCharges = charges.filter(item => paymentFilter === 'all' || item.paid_status === paymentFilter);
  const statusPill = (item: Charge) => (
    <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${item.paid_status === 'paid' ? 'bg-forest/10 text-forest' : 'bg-destructive/10 text-destructive'}`}>
      {item.paid_status === 'paid' ? say('Paid') : item.paid_status === 'unpaid' ? say('Waiting') : item.paid_status}
    </span>
  );
  const preview = (charge: Charge | null) => (
    <dl className="text-[13.5px]">
      {receiptRows(charge).map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 border-t border-border/50 py-2 first:border-t-0">
          <dt className="text-muted-foreground">{label}</dt><dd className="break-words text-right font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
  const foldTrigger = 'group flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const tabClass = 'rounded-[10px] px-0 py-2 text-[13.5px] font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm';

  return (
    <Tabs value={tab} onValueChange={selectTab} className="min-w-0 space-y-6" data-tour="therapist-billing-hub">
      <PhotoHeader
        image={workspacePhoto}
        title={say('Billing')}
        subtitle={say('Get paid, track payments and send superbills.')}
        children={planPill}
      />
      <TabsList aria-label={say('Billing sections')} className="grid h-auto w-full grid-cols-4 rounded-2xl bg-muted p-1">
        <TabsTrigger value="getting-paid" className={tabClass}>{say('Get paid')}</TabsTrigger>
        <TabsTrigger value="payments" className={tabClass}>{say('Payments')}</TabsTrigger>
        <TabsTrigger value="superbills" className={tabClass}>{say('Superbills')}</TabsTrigger>
        <TabsTrigger value="your-plan" className={tabClass}>{say('Plan')}</TabsTrigger>
      </TabsList>

      <TabsContent value="getting-paid" forceMount hidden={tab !== 'getting-paid'} className="mt-0">
        <GetPaidSection />
      </TabsContent>

      <TabsContent value="payments" forceMount hidden={tab !== 'payments'} className="mt-0 space-y-4">
        {!loading && !failed && charges.length > 0 && sameCurrency && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/70 bg-card px-4 py-3"><p className="font-display text-[26px] text-foreground">{money(receivedThisMonth, currencyOf)}</p><p className="text-[12.5px] text-muted-foreground">{say('Received in {{month}}', { month: new Date().toLocaleDateString(dateLanguage(), { month: 'long' }) })}</p></div>
            <div className="rounded-2xl border border-border/70 bg-card px-4 py-3"><p className="font-display text-[26px] text-foreground">{money(waitingTotal, currencyOf)}</p><p className="text-[12.5px] text-muted-foreground">{say('Waiting · sessions: {{number}}', { number: waiting.length })}</p></div>
          </div>
        )}
        <section aria-labelledby="session-payments-title" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="session-payments-title" className="px-1 font-display text-[22px] leading-tight text-foreground">{say('Payments')}</h2>
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" aria-label={say('Refresh payments')} onClick={() => setRevision(value => value + 1)} disabled={loading}><RefreshCw className="h-4 w-4" aria-hidden="true" /></Button>
          </div>
          {loading ? <BrandLoader /> : failed ? <p role="alert">{say("We couldn't load your session payments. Please refresh.")}</p> : charges.length === 0 ? <p className="rounded-2xl border border-border/70 bg-card p-4 text-sm text-muted-foreground">{say('No payments yet. They appear here after a client pays for a booking.')}</p> : (
            <>
              <div role="group" aria-label={say('Show payments')} className="flex gap-2">
                {([['all', 'All'], ['paid', 'Paid'], ['unpaid', 'Waiting']] as const).map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={paymentFilter === id} onClick={() => setPaymentFilter(id)}
                    className={`min-h-10 rounded-full border px-4 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${paymentFilter === id ? 'border-forest bg-forest text-forest-foreground' : 'border-border/70 bg-card text-foreground hover:bg-muted'}`}>
                    {label}
                  </button>
                ))}
              </div>
              {visibleCharges.length === 0 ? <p className="px-1 text-sm text-muted-foreground">{say('Nothing here.')}</p> : (
                <ul className="overflow-hidden rounded-2xl border border-border/70 bg-card" aria-label={say('Session payment records')}>
                  {visibleCharges.map(item => (
                    <li key={item.id} className="border-b border-border/60 last:border-b-0">
                      <button type="button" onClick={() => setReceiptFor(item.id)} className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                        <span className="min-w-0">
                          <span className="block truncate text-[15px] font-semibold">{clientNameOf(item) || say('Client')}</span>
                          <span className="block text-[12.5px] text-muted-foreground">{niceDate(item.session_date)}{item.paid_via ? ` · ${item.paid_via === 'card' ? say('card') : say('recorded by you')}` : ''}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className="text-right">
                            <span className="block text-[14.5px] font-bold">{money(item.amount, item.currency)}</span>
                            {statusPill(item)}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="px-1 text-[12.5px] text-muted-foreground">{say('Tap a payment for its receipt.')}</p>
            </>
          )}
        </section>
        <Dialog open={!!receiptCharge} onOpenChange={(open) => { if (!open) setReceiptFor(null); }}>
          <DialogContent className="max-w-md rounded-3xl">
            <DialogHeader>
              <DialogTitle className="font-display text-[22px] font-normal">{receiptCharge ? clientNameOf(receiptCharge) || say('Client') : ''}</DialogTitle>
              <DialogDescription>{receiptCharge ? `${niceDate(receiptCharge.session_date)} · ${money(receiptCharge.amount, receiptCharge.currency)}` : ''}</DialogDescription>
            </DialogHeader>
            {receiptCharge && (
              <div className="space-y-4">
                {preview(receiptCharge)}
                <div className="flex flex-col gap-2">
                  {receiptCharge.paid_status === 'unpaid' && receiptCharge.stripe_checkout_session_id && (
                    <Button variant="outline" className="h-11 rounded-full" disabled={checkingCharge !== null} onClick={() => verifyCharge(receiptCharge.id)}>{checkingCharge === receiptCharge.id ? say('Checking…') : say('Check card payment')}</Button>
                  )}
                  <Button className="h-11 gap-2 rounded-full" disabled={downloading !== null} onClick={() => download(receiptCharge)}>
                    {downloading === receiptCharge.id ? <BrandLoader className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}{say('Download superbill')}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </TabsContent>

      <TabsContent value="superbills" forceMount hidden={tab !== 'superbills'} className="mt-0 space-y-3">
        <div className="px-1">
          <h2 id="superbill-title" className="font-display text-[22px] leading-tight text-foreground">{say('Superbills')}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">{say('A receipt clients can send to their insurer.')}</p>
        </div>
        {loading ? <BrandLoader /> : failed ? (
          <div role="alert" className="space-y-2"><p>{say("We couldn't load your receipts or billing details.")}</p><Button variant="outline" onClick={() => { setLoading(true); setRevision(value => value + 1); }}>{say('Retry')}</Button></div>
        ) : charges.length === 0 ? (
          <p className="rounded-2xl border border-border/70 bg-card p-4 text-sm text-muted-foreground">{say('No sessions to bill yet. Each paid or logged session appears here with its own PDF.')}</p>
        ) : (
          <ul aria-labelledby="superbill-title" className="overflow-hidden rounded-2xl border border-border/70 bg-card">
            {charges.map(item => {
              const who = clientNameOf(item) || say('Client');
              return (
                <li key={item.id} className="flex items-center gap-3 border-b border-border/60 px-4 py-3.5 last:border-b-0">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest"><FileText className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{who} · {niceDate(item.session_date)}</p>
                    <p className="text-[12.5px] text-muted-foreground">{money(item.amount, item.currency)} · {item.paid_status === 'unpaid' ? 'waiting' : item.paid_status}{item.cpt_code ? '' : say(' · codes missing')}</p>
                  </div>
                  <Button variant="outline" size="sm" className="h-10 shrink-0 gap-1.5 rounded-full" disabled={downloading !== null} aria-label={say('Download superbill for {{who}}, {{date}}', { who, date: niceDate(item.session_date) })} onClick={() => download(item)}>
                    {downloading === item.id ? <BrandLoader className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}{say('PDF')}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}

        <Collapsible className="rounded-2xl border border-border/70 bg-card">
          <CollapsibleTrigger className={foldTrigger}>
            <span>
              <span className="block text-[15px] font-semibold text-foreground">{say('Your details on receipts')}</span>
              <span className="block text-[12.5px] text-muted-foreground">{loading ? '' : missingLabels.length ? say('{{number}} missing: {{list}}', { number: missingLabels.length, list: missingLabels.join(', ') }) : say('All added')}</span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent forceMount className="px-4 pb-4 data-[state=closed]:hidden">
            <BillingDetailsCard therapistId={user.id} onSaved={() => setRevision(value => value + 1)} />
          </CollapsibleContent>
        </Collapsible>

        <Collapsible className="rounded-2xl border border-border/70 bg-card">
          <CollapsibleTrigger className={foldTrigger}>
            <span className="text-[15px] font-semibold text-foreground">{say('See a sample superbill')}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 px-4 pb-4">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-forest">{say('Sample only · not for claims')}</p>
            {preview(null)}
            <Button variant="outline" onClick={() => download(null)} disabled={downloading !== null} className="h-11 w-full gap-2 rounded-full">{downloading === 'sample' ? <BrandLoader className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}{say('Download sample PDF')}</Button>
          </CollapsibleContent>
        </Collapsible>
        <p className="px-1 text-[12.5px] text-muted-foreground">{say("A superbill isn't a claim. You add the clinical codes yourself; check names and insurer rules before sending.")}</p>
      </TabsContent>

      <TabsContent value="your-plan" forceMount hidden={tab !== 'your-plan'} className="mt-0 space-y-6">
        <TherapistSubscriptionCard />
        {planExtras}
      </TabsContent>
    </Tabs>
  );
}
