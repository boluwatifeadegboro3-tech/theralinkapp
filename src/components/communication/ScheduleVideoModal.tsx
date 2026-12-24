import { Input } from '@/components/ui/input';
import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { format } from '@/lib/dateFormat';
import { CalendarIcon, Video } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useVideoSessions } from '@/hooks/useVideoSessions';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { bookingNeedsPayment, formatSessionFee } from '@/lib/sessionFee';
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
  const { fee: savedFee } = useSavedSessionFee(open ? user?.id : null);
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            {t('scheduleVideoModal.title')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            {t('scheduleVideoModal.scheduleWithPrefix')} <strong>{clientName}</strong>
          </p>
          <div className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <Video className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
            <span>{t('scheduleVideoModal.secureLinkNotice')}</span>
          </div>
          {payFirst && savedFee && (
            <p role="status" className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-foreground">
              {say('{{clientName}} pays your saved fee of {{formatSessionFee}} to confirm this time. It appears in your sessions once the payment goes through.', { clientName, formatSessionFee: formatSessionFee(savedFee) })}
            </p>
          )}

          <div className="space-y-2">
            <Label>{t('scheduleVideoModal.dateLabel')}</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : t('scheduleVideoModal.selectDate')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) =>
                    date < new Date(new Date().setHours(0, 0, 0, 0))
                  }
                  autoFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-2">
              <Label>{t('scheduleVideoModal.hourLabel')}</Label>
              <Select value={hour} onValueChange={setHour}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOURS_12.map((h) => (
                    <SelectItem key={h.value} value={h.value}>
                      {h.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('scheduleVideoModal.minLabel')}</Label>
              <Select value={minute} onValueChange={setMinute}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MINUTES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('scheduleVideoModal.durationLabel')} {say('(min)')}</Label>
              <Input type="number" inputMode="numeric" min={5} max={240} value={duration} onChange={(e) => setDuration(e.target.value)} aria-label={say('Duration in minutes')} placeholder={say('Minutes')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('scheduleVideoModal.notesLabel')}</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('scheduleVideoModal.notesPlaceholder')}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('scheduleVideoModal.cancel')}
          </Button>
          <Button onClick={handleSchedule} disabled={loading || !date}>
            {loading && <BrandLoader className="mr-2 h-4 w-4 animate-spin" />}
            {t('scheduleVideoModal.scheduleSessionBtn')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
