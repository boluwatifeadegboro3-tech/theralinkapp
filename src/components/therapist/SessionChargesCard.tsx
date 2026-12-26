import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';
import { useSay } from '@/i18n/plain';
import { formatSessionFee } from '@/lib/sessionFee';
import { feeCurrencyOptions } from '@/lib/currencyUtils';

type PaidStatus = 'unpaid' | 'paid' | 'waived';

interface SessionCharge {
  id: string;
  session_date: string;
  amount: number;
  currency: string;
  paid_status: PaidStatus;
  paid_via?: 'card' | 'manual' | null;
  refunded_at?: string | null;
  notes?: string | null;
}

interface SessionChargesCardProps {
  therapistId: string;
  clientId: string;
}

export function SessionChargesCard({ therapistId, clientId }: SessionChargesCardProps) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [charges, setCharges] = useState<SessionCharge[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('gbp');
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [paidStatus, setPaidStatus] = useState<PaidStatus>('unpaid');

  const fetchCharges = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('session_charges')
      .select('id, session_date, amount, currency, paid_status, paid_via, refunded_at, notes')
      .eq('therapist_id', therapistId)
      .eq('client_id', clientId)
      .order('session_date', { ascending: false })
      .limit(10);
    if (error) {
      console.error('Error fetching session charges:', error);
      setFetchError(true);
      setCharges([]);
    } else {
      setFetchError(false);
      setCharges((data as unknown as SessionCharge[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchCharges run after its awaited Supabase call resolves, not synchronously in this effect
    fetchCharges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [therapistId, clientId]);

  const resetForm = () => {
    setAmount('');
    setSessionDate(new Date().toISOString().split('T')[0]);
    setPaidStatus('unpaid');
  };

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount);
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount < 0) return;
    setSaving(true);
    try {
      const payload: Database['public']['Tables']['session_charges']['Insert'] = {
        therapist_id: therapistId,
        client_id: clientId,
        session_date: sessionDate,
        amount: parsedAmount,
        currency,
        paid_status: paidStatus,
        paid_via: paidStatus === 'paid' ? 'manual' : null,
      };
      const { error } = await supabase.from('session_charges').insert(payload);
      if (error) throw error;
      toast({ title: t('sessionCharges.saved') });
      setDialogOpen(false);
      resetForm();
      fetchCharges();
    } catch {
      toast({ title: t('sessionCharges.saveError'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const togglePaid = async (charge: SessionCharge) => {
    // A card payment really happened; it can't be switched back by hand.
    if (charge.paid_via === 'card') return;
    const next: PaidStatus = charge.paid_status === 'paid' ? 'unpaid' : 'paid';
    const { error } = await supabase
      .from('session_charges')
      .update({ paid_status: next, paid_via: next === 'paid' ? 'manual' : null })
      .eq('id', charge.id);
    if (!error) {
      setCharges((prev) => prev.map((c) => (c.id === charge.id ? { ...c, paid_status: next } : c)));
    } else {
      console.error('Error updating charge paid status:', error);
      toast({ title: t('sessionCharges.updateError'), variant: 'destructive' });
    }
  };

  const [refundingId, setRefundingId] = useState<string | null>(null);
  const issueRefund = async (charge: SessionCharge) => {
    if (!window.confirm(t('sessionCharges.refundConfirm', { defaultValue: 'Refund this payment in full to your client? This cannot be undone.' }))) return;
    setRefundingId(charge.id);
    const { data, error } = await supabase.functions.invoke('book-paid-session', { body: { action: 'refund', charge_id: charge.id } });
    setRefundingId(null);
    if (error || !data?.refunded) {
      toast({ title: t('sessionCharges.refundError', { defaultValue: "This payment couldn't be refunded." }), variant: 'destructive' });
      return;
    }
    setCharges((prev) => prev.map((c) => (c.id === charge.id ? { ...c, paid_status: 'waived', refunded_at: new Date().toISOString() } : c)));
    toast({ title: t('sessionCharges.refunded', { defaultValue: 'Refunded in full' }) });
  };

  return (
    <>
      <section aria-labelledby="client-payments-title">
        <div className="flex items-center justify-between gap-3">
          <h2 id="client-payments-title" className="font-display text-[23px] leading-tight text-foreground">{t('workspace.tabs.payments', 'Payments')}</h2>
          <Button variant="ghost" className="h-11 rounded-full px-3 font-semibold text-forest" onClick={() => setDialogOpen(true)}>{t('sessionCharges.logCharge')}</Button>
        </div>
        <div className="mt-3 overflow-hidden rounded-[22px] border border-card-border bg-card">
          {loading ? (
            <div className="space-y-2 p-5">{[1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : fetchError ? (
            <p role="alert" className="px-5 py-5 text-[15px] text-destructive">{t('sessionCharges.fetchError')}</p>
          ) : charges.length === 0 ? (
            <p className="px-5 py-5 text-[15px] text-muted-foreground">{t('sessionCharges.empty')}</p>
          ) : charges.map((charge) => {
            const byCard = charge.paid_via === 'card';
            const status = charge.refunded_at
              ? t('sessionCharges.refunded', { defaultValue: 'Refunded in full' })
              : `${charge.paid_status === 'paid' ? t('sessionCharges.statusPaid') : charge.paid_status === 'waived' ? t('sessionCharges.statusWaived') : t('sessionCharges.statusUnpaid')}${byCard ? say(' · card') : ''}`;
            return (
              <div key={charge.id} className="flex min-h-[72px] items-center justify-between gap-4 border-b border-border/60 px-5 py-3.5 last:border-0">
                <div className="min-w-0">
                  <p className="text-[16px] font-semibold text-foreground">{formatSessionFee(charge)}</p>
                  <p className="mt-0.5 text-[14px] text-muted-foreground">{format(new Date(`${charge.session_date.slice(0, 10)}T00:00`), 'd MMMM yyyy')}</p>
                  {charge.notes === 'Late cancellation: fee kept' && !charge.refunded_at && (
                    <p className="mt-0.5 text-[14px] text-muted-foreground">{t('sessionCharges.lateCancel', { defaultValue: 'Late cancellation: fee kept' })}</p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  {byCard || charge.refunded_at ? <p className="text-[14px] text-foreground">{status}</p> : (
                    <Button type="button" variant="outline" className="h-11 rounded-full px-4 text-[14px]" onClick={() => togglePaid(charge)}>
                      {charge.paid_status === 'paid' && <Check className="mr-1.5 h-4 w-4" aria-hidden="true" />}{status}
                    </Button>
                  )}
                  {byCard && charge.paid_status === 'paid' && !charge.refunded_at && (
                    <Button type="button" variant="link" className="h-auto min-h-6 p-0 text-[14px] text-muted-foreground"
                      disabled={refundingId === charge.id} onClick={() => issueRefund(charge)}>
                      {t('sessionCharges.issueRefund', { defaultValue: 'Issue full refund' })}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('sessionCharges.dialogTitle')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="charge-amount">{t('sessionCharges.amountLabel')}</Label>
              <Input id="charge-amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="charge-currency">{say('Currency')}</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger id="charge-currency"><SelectValue /></SelectTrigger>
                <SelectContent>{feeCurrencyOptions(t, currency).map((o) => <SelectItem key={o.code} value={o.code}>{o.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="charge-date">{t('sessionCharges.dateLabel')}</Label>
              <Input id="charge-date" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="charge-status">{t('sessionCharges.paidStatusLabel')}</Label>
              <Select value={paidStatus} onValueChange={(v) => setPaidStatus(v as PaidStatus)}>
                <SelectTrigger id="charge-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unpaid">{t('sessionCharges.statusUnpaid')}</SelectItem>
                  <SelectItem value="paid">{t('sessionCharges.statusPaid')}</SelectItem>
                  <SelectItem value="waived">{t('sessionCharges.statusWaived')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave} disabled={saving || !amount}>
              {t('sessionCharges.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
