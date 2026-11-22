import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Receipt, Download } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { generateSuperbillPdf } from '@/lib/generateSuperbillPdf';
import { billingProfileRows, type BillingProfile } from '@/lib/billingProfile';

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
 * record-keeping only — no payment is collected through the platform.
 */
export function BillingReceiptsCard({ therapistUserId, therapistName }: BillingReceiptsCardProps) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [charges, setCharges] = useState<SessionCharge[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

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
  }, [user, therapistUserId]);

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
        title: t('billingReceiptsCard.pdf.title'),
        generatedOn: (date: string) => t('billingReceiptsCard.pdf.generatedOn', { date }),
        therapist: t('billingReceiptsCard.pdf.therapist'),
        client: t('billingReceiptsCard.pdf.client'),
        sessionDate: t('billingReceiptsCard.pdf.sessionDate'),
        cptCode: t('billingReceiptsCard.pdf.cptCode'),
        diagnosisCode: t('billingReceiptsCard.pdf.diagnosisCode'),
        amount: t('billingReceiptsCard.pdf.amount'),
        paymentStatus: t('billingReceiptsCard.pdf.paymentStatus'),
        disclaimer: t('billingReceiptsCard.pdf.disclaimer'),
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
                <Button size="sm" variant="outline" className="h-7 gap-1 text-xs shrink-0" onClick={() => handleDownload(charge)}>
                  <Download className="h-3.5 w-3.5" />
                  {t('billingReceiptsCard.download')}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
