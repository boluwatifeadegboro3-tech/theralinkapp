import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { startOfDay } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Calendar as CalendarIcon, Clock, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';

interface ProposeSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  therapistClientId: string;
  clientName: string;
}

interface SlotState {
  date: Date | undefined;
  hour: string;
  minute: string;
}

const defaultSlot = (): SlotState => ({ date: undefined, hour: '10', minute: '00' });

function buildTimestamp(slot: SlotState): Date | null {
  if (!slot.date) return null;
  const d = new Date(slot.date);
  d.setHours(parseInt(slot.hour), parseInt(slot.minute), 0, 0);
  return d;
}

// 12-hour clock: 12, 1, 2, … 11 AM then 12, 1, … 11 PM (stored as 24h internally)
const HOURS_12 = [
  { label: '12 AM', value: '00' },
  ...Array.from({ length: 11 }, (_, i) => ({ label: `${i + 1} AM`, value: String(i + 1).padStart(2, '0') })),
  { label: '12 PM', value: '12' },
  ...Array.from({ length: 11 }, (_, i) => ({ label: `${i + 1} PM`, value: String(i + 13).padStart(2, '0') })),
];
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

function SlotPicker({ slot, onChange, label, required }: {
  slot: SlotState;
  onChange: (s: SlotState) => void;
  label: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="flex gap-2 flex-wrap">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'justify-start text-left font-normal h-9 flex-1 min-w-[140px]',
                !slot.date && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-3.5 w-3.5" />
              {slot.date ? format(slot.date, 'MMM d, yyyy') : 'Pick date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={slot.date}
              onSelect={(d) => onChange({ ...slot, date: d })}
              disabled={(d) => d < startOfDay(new Date())}
              autoFocus
              className={cn('p-3 pointer-events-auto')}
            />
          </PopoverContent>
        </Popover>
        <Select value={slot.hour} onValueChange={(v) => onChange({ ...slot, hour: v })}>
          <SelectTrigger className="h-9 w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HOURS_12.map(h => (
              <SelectItem key={h.value} value={h.value}>{h.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={slot.minute} onValueChange={(v) => onChange({ ...slot, minute: v })}>
          <SelectTrigger className="h-9 w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MINUTES.map(m => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function ProposeSessionDialog({ open, onOpenChange, therapistClientId, clientName }: ProposeSessionDialogProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [slot1, setSlot1] = useState<SlotState>(defaultSlot());
  const [slot2, setSlot2] = useState<SlotState>(defaultSlot());
  const [slot3, setSlot3] = useState<SlotState>(defaultSlot());
  const [duration, setDuration] = useState('50');
  const [message, setMessage] = useState('');
  const [fee, setFee] = useState('');
  const [feeCurrency, setFeeCurrency] = useState('gbp');
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setSlot1(defaultSlot());
    setSlot2(defaultSlot());
    setSlot3(defaultSlot());
    setDuration('50');
    setMessage('');
    setFee('');
  };

  const handleClose = () => {
    onOpenChange(false);
    reset();
  };

  const handleSubmit = async () => {
    if (!user || !slot1.date) return;
    const ts1 = buildTimestamp(slot1);
    if (!ts1) return;
    const ts2 = slot2.date ? buildTimestamp(slot2) : null;
    const ts3 = slot3.date ? buildTimestamp(slot3) : null;

    const feeValue = fee.trim() ? Number(fee) : null;
    if (feeValue !== null && (!Number.isFinite(feeValue) || feeValue <= 0 || feeValue > 10000)) {
      toast({ title: 'Enter a session fee between 0.01 and 10,000, or leave it empty', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await (supabase as any)
        .from('session_slot_proposals')
        .insert({
          therapist_client_id: therapistClientId,
          proposed_by: user.id,
          slot_1: ts1.toISOString(),
          slot_2: ts2?.toISOString() ?? null,
          slot_3: ts3?.toISOString() ?? null,
          duration_minutes: parseInt(duration),
          message: message.trim() || null,
          session_fee: feeValue,
          fee_currency: feeCurrency,
          status: 'pending',
        });
      if (error) throw error;

      // The client is notified server-side by a DB trigger on
      // session_slot_proposals inserts (see notify_client_of_session_proposal).

      toast({ title: t('scheduling.proposalSent') });
      handleClose();
    } catch {
      toast({ title: t('scheduling.proposalError'), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-primary" />
            {t('scheduling.proposeTitle')}. {clientName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <SlotPicker
            slot={slot1}
            onChange={setSlot1}
            label={t('scheduling.slot1')}
            required
          />
          <SlotPicker
            slot={slot2}
            onChange={setSlot2}
            label={t('scheduling.slot2')}
          />
          <SlotPicker
            slot={slot3}
            onChange={setSlot3}
            label={t('scheduling.slot3')}
          />

          <div className="space-y-1.5">
            <Label className="text-sm font-medium flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {t('scheduling.duration')}
            </Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger className="h-9 w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 min</SelectItem>
                <SelectItem value="45">45 min</SelectItem>
                <SelectItem value="50">50 min</SelectItem>
                <SelectItem value="60">60 min</SelectItem>
                <SelectItem value="90">90 min</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="propose-session-fee" className="text-sm font-medium">Session fee (optional)</Label>
            <div className="flex gap-2">
              <Input id="propose-session-fee" inputMode="decimal" type="number" min="0" step="0.01" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="e.g. 60" className="h-9 w-32" />
              <Select value={feeCurrency} onValueChange={setFeeCurrency}>
                <SelectTrigger className="h-9 w-24" aria-label="Fee currency"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['gbp', 'usd', 'eur', 'cad', 'aud'].map((c) => <SelectItem key={c} value={c}>{c.toUpperCase()}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">With a fee, the client pays when they pick a time, and the session is only booked once payment goes through. Card payments need Stripe set up in Billing.</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              {t('scheduling.message')}
            </Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('scheduling.messagePlaceholder')}
              rows={2}
              className="resize-none text-sm"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            {t('clients.cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || !slot1.date}
          >
            {submitting ? t('scheduling.proposalSending') : t('scheduling.proposalSend')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
