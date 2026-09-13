import { useState } from 'react';
import { format } from '@/lib/dateFormat';
import { CalendarIcon, Video, Loader2 } from 'lucide-react';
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
  const { createSession } = useVideoSessions();
  const { toast } = useToast();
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
        title: 'Select a date',
        description: 'Please select a date for the session',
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
          title: 'Invalid time',
          description: 'Please select a future date and time',
          variant: 'destructive',
        });
        return;
      }

      await createSession({
        therapistClientId,
        scheduledFor,
        durationMinutes: parseInt(duration),
        notes: notes || undefined,
      });

      onOpenChange(false);
      setDate(undefined);
      setHour('10');
      setMinute('00');
      setDuration('60');
      setNotes('');
    } catch (err) {
      console.error('Error scheduling session:', err);
      toast({
        title: 'Error',
        description: 'Failed to schedule video session',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const { t } = useTranslation('therapist');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Schedule Video Session
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            Schedule a video session with <strong>{clientName}</strong>
          </p>
          <div className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <Video className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
            <span>A secure video link will be generated. Both parties join from their browser via Jitsi Meet. no app required.</span>
          </div>

          <div className="space-y-2">
            <Label>Date</Label>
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
                  {date ? format(date, 'PPP') : 'Select date'}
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
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-2">
              <Label>Hour</Label>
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
              <Label>Min</Label>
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
              <Label>Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                  <SelectItem value="90">90 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes for the session..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSchedule} disabled={loading || !date}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Schedule Session
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
