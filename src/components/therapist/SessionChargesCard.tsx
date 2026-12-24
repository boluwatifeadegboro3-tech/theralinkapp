import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Receipt, Plus, Check } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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

type PaidStatus = 'unpaid' | 'paid' | 'waived';

interface SessionCharge {
  id: string;
  session_date: string;
  amount: number;
  currency: string;
  cpt_code: string | null;
  diagnosis_code: string | null;
  paid_status: PaidStatus;
  paid_via?: 'card' | 'manual' | null;
  refunded_at?: string | null;
  notes?: string | null;
}

interface SessionChargesCardProps {
  therapistId: string;
  clientId: string;
}

const CPT_OPTIONS = ['90791', '90832', '90834', '90837', '90847'];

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
  const [cptCode, setCptCode] = useState<string>('none');
  const [diagnosisCode, setDiagnosisCode] = useState('');
  const [paidStatus, setPaidStatus] = useState<PaidStatus>('unpaid');

  const fetchCharges = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('session_charges')
      .select('id, session_date, amount, currency, cpt_code, diagnosis_code, paid_status, paid_via, refunded_at, notes')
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
    setCptCode('none');
    setDiagnosisCode('');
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
        cpt_code: cptCode === 'none' ? null : cptCode,
        diagnosis_code: diagnosisCode.trim() || null,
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
      <Card>
        <CardHeader className="pb-2 pt-4 px-4 flex-row items-center justify-between gap-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Receipt className="h-4 w-4 text-primary" />
            {t('sessionCharges.heading')}
          </CardTitle>
          <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => setDialogOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            {t('sessionCharges.logCharge')}
          </Button>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {loading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : fetchError ? (
            <p className="text-sm text-destructive">{t('sessionCharges.fetchError')}</p>
          ) : charges.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('sessionCharges.empty')}</p>
          ) : (
            <div className="space-y-2">
              {charges.map((charge) => (
                <div key={charge.id} className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {format(new Date(charge.session_date), 'MMM d, yyyy')} · {charge.amount.toFixed(2)} {charge.currency.toUpperCase()}
                    </p>
                    {charge.cpt_code && (
                      <p className="text-xs text-muted-foreground">{charge.cpt_code}</p>
                    )}
                    {charge.refunded_at ? (
                      <p className="text-xs text-muted-foreground">{t('sessionCharges.refunded', { defaultValue: 'Refunded in full' })}</p>
                    ) : charge.notes === 'Late cancellation: fee kept' ? (
                      <p className="text-xs text-muted-foreground">{t('sessionCharges.lateCancel', { defaultValue: 'Late cancellation: fee kept' })}</p>
                    ) : null}
                  </div>
                  {charge.paid_via === 'card' && charge.paid_status === 'paid' && !charge.refunded_at && (
                    <Button type="button" variant="ghost" size="sm" className="text-xs shrink-0 text-muted-foreground"
                      disabled={refundingId === charge.id} onClick={() => issueRefund(charge)}>
                      {t('sessionCharges.issueRefund', { defaultValue: 'Issue full refund' })}
                    </Button>
                  )}
                  <Button
                    type="button" variant="ghost" size="sm"
                    disabled={charge.paid_via === 'card'}
                    className="text-xs shrink-0 gap-1"
                    onClick={() => togglePaid(charge)}
                  >
                    {charge.paid_status === 'paid' && <Check className="h-3 w-3" />}
                    {charge.paid_status === 'paid'
                      ? t('sessionCharges.statusPaid')
                      : charge.paid_status === 'waived'
                        ? t('sessionCharges.statusWaived')
                        : t('sessionCharges.statusUnpaid')}
                    {charge.paid_via === 'card' && say(' · card')}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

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
                <SelectContent>{['gbp', 'usd', 'eur', 'cad', 'aud'].map(value => <SelectItem key={value} value={value}>{value.toUpperCase()}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="charge-date">{t('sessionCharges.dateLabel')}</Label>
              <Input id="charge-date" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="charge-cpt">{t('sessionCharges.cptLabel')}</Label>
              <Select value={cptCode} onValueChange={setCptCode}>
                <SelectTrigger id="charge-cpt">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">—</SelectItem>
                  {CPT_OPTIONS.map((code) => (
                    <SelectItem key={code} value={code}>{code}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="charge-diagnosis">{t('sessionCharges.diagnosisLabel')}</Label>
              <Input id="charge-diagnosis" value={diagnosisCode} onChange={(e) => setDiagnosisCode(e.target.value)} />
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
