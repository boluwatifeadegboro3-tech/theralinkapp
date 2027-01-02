import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { format } from '@/lib/dateFormat';
import { Video } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useVideoSessions } from '@/hooks/useVideoSessions';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { bookingNeedsPayment, formatSessionFee, sessionBookingAllowed } from '@/lib/sessionFee';
import { useSay } from '@/i18n/plain';

interface ScheduleVideoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  therapistClientId: string;
  clientName: string;
}

export function ScheduleVideoModal({
  open,
  onOpenChange,
  therapistClientId,
  clientName,
}: ScheduleVideoModalProps) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { createSession } = useVideoSessions();
  const { toast } = useToast();
  const { user } = useAuth();
  const { fee: savedFee, loading: feeLoading, failed: feeFailed } = useSavedSessionFee(open ? user?.id : null);
  const canBook = !feeLoading && !feeFailed && sessionBookingAllowed(savedFee);
  const payFirst = bookingNeedsPayment(savedFee);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date>();
  const [hour, setHour] = useState('10');
  const [minute, setMinute] = useState('00');
  const [duration, setDuration] = useState('60');
  const [notes, setNotes] = useState('');

  const HOURS_12 = [
    { label: '12 AM', value: '0' },
    ...Array.from({ length: 11 }, (_, i) => ({ label: `${i + 1} AM`, value: String(i + 1) })),
    { label: '12 PM', value: '12' },
    ...Array.from({ length: 11 }, (_, i) => ({ label: `${i + 1} PM`, value: String(i + 13) })),
  ];
  const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  const handleSchedule = async () => {
    if (!canBook) return;
    if (!date) {
      toast({
        title: t('scheduleVideoModal.toastSelectDateTitle'),
        description: t('scheduleVideoModal.toastSelectDateDescription'),
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const scheduledFor = new Date(date);
      scheduledFor.setHours(parseInt(hour), parseInt(minute), 0, 0);

      if (scheduledFor <= new Date()) {
        toast({
          title: t('scheduleVideoModal.toastInvalidTimeTitle'),
          description: t('scheduleVideoModal.toastInvalidTimeDescription'),
          variant: 'destructive',
        });
        return;
      }

      const durationMinutes = Math.min(240, Math.max(5, parseInt(duration) || 60));
      if (payFirst && user) {
        // A saved fee means the client pays before the time is booked, so
        // this sends the time for them to pay and confirm.
        const { error } = await supabase.from('session_slot_proposals').insert({
          therapist_client_id: therapistClientId,
          proposed_by: user.id,
          slot_1: scheduledFor.toISOString(),
          duration_minutes: durationMinutes,
          message: notes.trim() || null,
          status: 'pending',
        });
        if (error) throw error;
        toast({
          title: say('Time sent to your client'),
          description: say("It's booked once {{name}} pays your {{fee}} fee.", { name: clientName, fee: savedFee ? formatSessionFee(savedFee) : '' }),
        });
      } else {
        await createSession({
          therapistClientId,
          scheduledFor,
          durationMinutes,
          notes: notes || undefined,
        });
      }

      onOpenChange(false);
      setDate(undefined);
      setHour('10');
      setMinute('00');
      setDuration('60');
      setNotes('');
    } catch (err) {
      console.error('Error scheduling session:', err);
      toast({
        title: t('common.error'),
        description: t('scheduleVideoModal.toastScheduleFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const days = Array.from({ length: 21 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const TIMES = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
  const LENGTHS = ['30', '45', '50', '60', '90'];
  const chosenTime = `${Number(hour)}:${minute}`;
  const [otherTime, setOtherTime] = useState(false);
  const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.toDateString() === b.toDateString();
  const endsAt = (() => {
    const m = Number(hour) * 60 + Number(minute) + (parseInt(duration) || 0);
    return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
  })();
  const chip = (on: boolean) => cn(
    'rounded-[14px] border text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    on ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:bg-muted/60',
  );
  const section = 'mb-2.5 mt-6 text-[13.5px] font-semibold text-foreground';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="block max-h-[92dvh] max-w-md overflow-y-auto rounded-[28px] bg-background p-5 sm:p-6">
        <DialogHeader className="text-left">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[17px] font-bold text-forest" aria-hidden="true">
              {clientName.trim().charAt(0).toUpperCase() || <Video className="h-5 w-5" />}
            </span>
            <div className="min-w-0">
              <DialogTitle className="font-display text-[22px] font-medium leading-tight">{t('scheduleVideoModal.bookTitle', 'Book a session')}</DialogTitle>
              <p className="text-[13.5px] text-muted-foreground">{t('scheduleVideoModal.withVideo', 'with {{name}} · video call', { name: clientName })}</p>
            </div>
          </div>
        </DialogHeader>

        <p className={section} id="svm-day">{t('scheduleVideoModal.dayLabel', 'Day')}</p>
        <div role="group" aria-labelledby="svm-day" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6">
          {days.map((d) => (
            <button key={d.toISOString()} type="button" aria-pressed={sameDay(d, date)} onClick={() => setDate(d)} className={cn(chip(sameDay(d, date)), 'flex w-[58px] shrink-0 flex-col items-center py-2.5')}>
              <span className={cn('text-[11px] font-semibold uppercase', sameDay(d, date) ? 'text-forest-foreground/75' : 'text-muted-foreground')}>{format(d, 'EEE')}</span>
              <span className="text-[17px]">{format(d, 'd')}</span>
            </button>
          ))}
        </div>
        {date && <p className="mt-2 text-[12.5px] text-muted-foreground">{format(date, 'EEEE d MMMM')}</p>}

        <p className={section} id="svm-time">{t('scheduleVideoModal.timeLabel', 'Time')}</p>
        <div role="group" aria-labelledby="svm-time" className="grid grid-cols-4 gap-2">
          {TIMES.map((tm) => {
            const on = !otherTime && chosenTime === tm;
            return (
              <button key={tm} type="button" aria-pressed={on} onClick={() => { const [h, m] = tm.split(':'); setHour(String(Number(h))); setMinute(m); setOtherTime(false); }} className={cn(chip(on), 'py-2.5')}>{tm}</button>
            );
          })}
        </div>
        <button type="button" aria-expanded={otherTime} onClick={() => setOtherTime(!otherTime)} className="mt-2 text-[13.5px] font-semibold text-forest hover:underline">
          {t('scheduleVideoModal.otherTime', 'Another time')}
        </button>
        {otherTime && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Select value={hour} onValueChange={setHour}>
              <SelectTrigger aria-label={t('scheduleVideoModal.hourLabel', 'Hour')}><SelectValue /></SelectTrigger>
              <SelectContent>{HOURS_12.map((h) => <SelectItem key={h.value} value={h.value}>{h.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={minute} onValueChange={setMinute}>
              <SelectTrigger aria-label={t('scheduleVideoModal.minLabel', 'Minutes')}><SelectValue /></SelectTrigger>
              <SelectContent>{MINUTES.filter((m) => Number(m) % 5 === 0).map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        <p className={section} id="svm-length">{t('scheduleVideoModal.lengthLabel', 'Length')}</p>
        <div role="group" aria-labelledby="svm-length" className="flex rounded-full bg-muted p-1">
          {LENGTHS.map((l) => (
            <button key={l} type="button" aria-pressed={duration === l} onClick={() => setDuration(l)} className={cn('flex-1 rounded-full py-2 text-[13.5px] font-semibold', duration === l ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground')}>
              {l}<span className="sr-only"> {t('scheduleVideoModal.minutes', 'minutes')}</span>
            </button>
          ))}
        </div>
        {!LENGTHS.includes(duration) && <p className="mt-2 text-[12.5px] text-muted-foreground">{t('scheduleVideoModal.customLength', '{{n}} minutes', { n: duration })}</p>}

        <p className={section}><label htmlFor="svm-note">{t('scheduleVideoModal.noteFor', 'Note for {{name}}', { name: clientName })}</label> <span className="font-normal text-muted-foreground">· {t('scheduleVideoModal.optional', 'optional')}</span></p>
        <Textarea id="svm-note" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('scheduleVideoModal.notePlaceholder', 'Anything to bring or think about before')} rows={2} className="rounded-[16px] bg-card" />

        {date && (
          <div role="status" className="mt-6 rounded-[18px] border border-card-border bg-card px-4 py-3.5">
            <p className="text-[15px] font-semibold text-foreground">{format(date, 'EEE d MMM')}, {chosenTime}–{endsAt}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              {payFirst && savedFee
                ? t('scheduleVideoModal.paySummary', '{{name}} pays your {{fee}} fee to confirm. The video link appears in both your sessions.', { name: clientName, fee: formatSessionFee(savedFee) })
                : t('scheduleVideoModal.bookSummary', 'The video link appears in both your sessions. No app needed.')}
            </p>
          </div>
        )}

        <Button onClick={handleSchedule} disabled={loading || !date || !canBook} className="mt-5 h-12 w-full rounded-full bg-forest text-[15px] font-semibold text-forest-foreground hover:bg-forest/90">
          {loading && <BrandLoader className="mr-2 h-4 w-4" />}
          {!canBook ? say('Ask about fees') : date
            ? payFirst ? t('scheduleVideoModal.sendTo', 'Send to {{name}}', { name: clientName }) : t('scheduleVideoModal.bookBtn', 'Book session')
            : t('scheduleVideoModal.chooseDay', 'Choose a day')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
