import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Receipt, Download, CreditCard } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { readFunctionError } from '@/lib/functionError';
import { format } from '@/lib/dateFormat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { generateSuperbillPdf } from '@/lib/generateSuperbillPdf';
import { pdfT } from '@/lib/pdfWords';
import { billingProfileRows, type BillingProfile } from '@/lib/billingProfile';
import { useSay } from '@/i18n/plain';

interface SessionCharge {
  id: string;
  session_date: string;
  amount: number;
  currency: string;
  cpt_code: string | null;
  diagnosis_code: string | null;
  paid_status: 'unpaid' | 'paid' | 'waived';
}

interface BillingReceiptsCardProps {
  therapistUserId: string;
  therapistName: string;
}

/**
 * Lets a connected client see what their therapist charged them and
 * download a receipt they can submit to their own insurance. Self-reported
 * When the therapist has linked Stripe, unpaid charges can be paid by card
 * and the money goes straight to the therapist.
 */
export function BillingReceiptsCard({ therapistUserId, therapistName }: BillingReceiptsCardProps) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [charges, setCharges] = useState<SessionCharge[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [acceptsCard, setAcceptsCard] = useState(false);
  const [paying, setPaying] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  // Can this therapist take card payments? (yes/no only, checked server-side)
  useEffect(() => {
    if (!user) return;
    supabase
      .rpc('therapist_accepts_card_payments', { _therapist_id: therapistUserId })
      .then(({ data }) => setAcceptsCard(data === true));
  }, [user, therapistUserId, reloadKey]);

  // Back from Stripe: confirm the payment with the server, then refresh.
  const paidParam = searchParams.get('paid');
  useEffect(() => {
    if (!user || !paidParam) return;
    (async () => {
      const { data, error } = await supabase.functions.invoke('pay-session-charge', { body: { action: 'verify', charge_id: paidParam } });
      if (error) {
        toast({ title: say("Couldn't confirm payment yet"), description: say('Your payment has not been repeated. Reload this page to try checking again.'), variant: 'destructive' });
        return;
      }
      if (data?.paid) toast({ title: say('Payment received'), description: say('Thank you. Your receipt now shows it as paid.') });
      const next = new URLSearchParams(searchParams);
      next.delete('paid');
      setSearchParams(next, { replace: true });
      setReloadKey((k) => k + 1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, paidParam]);

  const payByCard = async (charge: SessionCharge) => {
    const tab = window.open('', '_blank');
    setPaying(charge.id);
    const { data, error } = await supabase.functions.invoke('pay-session-charge', {
      body: { action: 'checkout', charge_id: charge.id, origin: window.location.origin },
    });
    setPaying(null);
    if (error || !data?.url) {
      tab?.close();
      const body = await readFunctionError(error, data);
      const message = typeof body?.error === 'string' ? body.error : say('Please try again.');
      toast({ title: say("Couldn't start the payment"), description: message, variant: 'destructive' });
      return;
    }
    if (tab && !tab.closed) {
      tab.opener = null;
      tab.location.href = data.url as string;
    } else window.location.assign(data.url as string);
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('session_charges' as any)
          .select('id, session_date, amount, currency, cpt_code, diagnosis_code, paid_status')
          .eq('client_id', user.id)
          .eq('therapist_id', therapistUserId)
          // Unpaid booking holds are paid from the session time picker, not here.
          .or('slot_proposal_id.is.null,paid_status.neq.unpaid')
          .order('session_date', { ascending: false })
          .limit(20);
        if (error) {
          console.error('Error fetching billing receipts:', error);
          setFetchError(true);
          setCharges([]);
        } else {
          setFetchError(false);
          setCharges((data as unknown as SessionCharge[]) || []);
        }
      } catch (e) {
        console.error('Error fetching billing receipts:', e);
        setFetchError(true);
        setCharges([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, therapistUserId, reloadKey]);

  if (!loading && !fetchError && charges.length === 0) return null;

  const statusLabel = (status: SessionCharge['paid_status']) =>
    status === 'paid'
      ? t('billingReceiptsCard.statusPaid')
      : status === 'waived'
        ? t('billingReceiptsCard.statusWaived')
        : t('billingReceiptsCard.statusUnpaid');

  const handleDownload = async (charge: SessionCharge) => {
    if (!user) return;
    const [{ data: billing }, { data: me }] = await Promise.all([
      supabase
        .from('therapist_billing_profiles' as any)
        .select('practice_name, npi, license_number, license_state, taxonomy_code, practice_address, practice_phone')
        .eq('therapist_id', therapistUserId)
        .maybeSingle(),
      supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
    ]);
    const pdfText = pdfT(t);
    generateSuperbillPdf({
      therapistName,
      clientName: ((me as { full_name?: string | null } | null)?.full_name || user.email) ?? '',
      practitionerRows: billingProfileRows(billing as unknown as BillingProfile | null),
      sessionDate: charge.session_date,
      amount: charge.amount,
      currency: charge.currency,
      cptCode: charge.cpt_code,
      diagnosisCode: charge.diagnosis_code,
      paidStatus: statusLabel(charge.paid_status),
      copy: {
        title: pdfText('billingReceiptsCard.pdf.title'),
        generatedOn: (date: string) => pdfText('billingReceiptsCard.pdf.generatedOn', { date }),
        therapist: pdfText('billingReceiptsCard.pdf.therapist'),
        client: pdfText('billingReceiptsCard.pdf.client'),
        sessionDate: pdfText('billingReceiptsCard.pdf.sessionDate'),
        cptCode: pdfText('billingReceiptsCard.pdf.cptCode'),
        diagnosisCode: pdfText('billingReceiptsCard.pdf.diagnosisCode'),
        amount: pdfText('billingReceiptsCard.pdf.amount'),
        paymentStatus: pdfText('billingReceiptsCard.pdf.paymentStatus'),
        disclaimer: pdfText('billingReceiptsCard.pdf.disclaimer'),
      },
    });
  };

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm flex items-center gap-2">
          <Receipt className="h-4 w-4 text-primary" />
          {t('billingReceiptsCard.heading')}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {loading ? (
          <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : fetchError ? (
          <p className="text-sm text-destructive">{t('billingReceiptsCard.fetchError')}</p>
        ) : (
          <div className="space-y-2">
            {charges.map((charge) => (
              <div key={charge.id} className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {format(new Date(charge.session_date), 'MMM d, yyyy')} · {charge.amount.toFixed(2)} {charge.currency.toUpperCase()}
                  </p>
                  <Badge variant={charge.paid_status === 'paid' ? 'secondary' : 'outline'} className="text-[10px] mt-1">
                    {statusLabel(charge.paid_status)}
                  </Badge>
                </div>
                <div className="flex shrink-0 gap-2">
                  {acceptsCard && charge.paid_status === 'unpaid' && (
                    <Button size="sm" className="h-7 gap-1 text-xs" onClick={() => payByCard(charge)} disabled={paying === charge.id}>
                      <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                      {paying === charge.id ? say('Opening…') : say('Pay by card')}
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => handleDownload(charge)}>
                    <Download className="h-3.5 w-3.5" />
                    {t('billingReceiptsCard.download')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
