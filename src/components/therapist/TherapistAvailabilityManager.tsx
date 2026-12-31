import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Clock } from 'lucide-react';
import { announceTherapistSetupSaved } from '@/lib/tourEvents';
import { LoadFailed } from '@/components/common/LoadFailed';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { useSay } from '@/i18n/plain';

interface AvailabilitySlot {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

const TIME_OPTIONS: string[] = [];
for (let h = 6; h <= 21; h++) {
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:00`);
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:30`);
}

/** Clients see weekly times on their own clock, which needs the therapist's time zone. Never replaces a saved one. */
const saveMissingTimeZone = async (therapistId: string) =>
  await supabase
    .from('profiles')
    .update({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
    .eq('id', therapistId)
    .is('timezone', null);

export function TherapistAvailabilityManager() {
  const say = useSay();
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const daysObj = t('availability.days', { returnObjects: true }) as unknown as Record<string, string>;
  const DAYS = ['0', '1', '2', '3', '4', '5', '6'].map((k) => daysObj[k]);

  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [savingSlot, setSavingSlot] = useState(false);

  // New slot form state
  const [newDay, setNewDay] = useState<string>('1');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('17:00');

  const [slotsFailed, setSlotsFailed] = useState(false);
  const fetchSlots = async () => {
    if (!user) return;
    setLoadingSlots(true);
    const { data, error } = await (supabase as any)
      .from('therapist_availability_slots')
      .select('*')
      .eq('therapist_id', user.id)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });
    setSlotsFailed(!!error);
    if (!error) setSlots((data as AvailabilitySlot[]) || []);
    setLoadingSlots(false);
    // Times added before this was saved; tried again on the next visit if it fails.
    if (data?.length) await saveMissingTimeZone(user.id);
  };

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited calls resolve, not synchronously in the effect
    fetchSlots();
  }, [user]);

  const addSlot = async () => {
    if (!user) return;
    if (newStart >= newEnd) {
      toast({ title: t('availability.invalidTimeTitle'), description: t('availability.invalidTimeDescription'), variant: 'destructive' });
      return;
    }
    setSavingSlot(true);
    const { error: zoneError } = await saveMissingTimeZone(user.id);
    if (zoneError) {
      toast({ title: t('availability.error'), description: t('availability.couldNotSaveSlot'), variant: 'destructive' });
      setSavingSlot(false);
      return;
    }
    const { error } = await (supabase as any)
      .from('therapist_availability_slots')
      .insert({
        therapist_id: user.id,
        day_of_week: parseInt(newDay),
        start_time: newStart,
        end_time: newEnd,
        is_active: true,
      });
    if (error) {
      toast({ title: t('availability.error'), description: t('availability.couldNotSaveSlot'), variant: 'destructive' });
    } else {
      toast({ title: t('availability.saved'), description: '' });
      fetchSlots();
      announceTherapistSetupSaved();
    }
    setSavingSlot(false);
  };

  const removeSlot = async (id: string) => {
    const { error } = await (supabase as any).from('therapist_availability_slots').delete().eq('id', id);
    if (error) { notifyChangeFailed(); return; }
    setSlots(prev => prev.filter(s => s.id !== id));
  };

  const toggleSlotActive = async (id: string, current: boolean) => {
    const { error } = await (supabase as any)
      .from('therapist_availability_slots')
      .update({ is_active: !current })
      .eq('id', id);
    if (error) { notifyChangeFailed(); return; }
    setSlots(prev => prev.map(s => s.id === id ? { ...s, is_active: !current } : s));
  };

  return (
    <div>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <p className="text-[16px] leading-relaxed text-foreground">{say('Clients can ask for any hour inside these times.')}</p>
          {/* Add new slot */}
          <div className="flex flex-wrap gap-2 items-end p-3 bg-muted/40 rounded-lg border">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('availability.day')}</span>
              <Select value={newDay} onValueChange={setNewDay}>
                <SelectTrigger className="w-36 h-11 text-sm" aria-label={t('availability.day')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d, i) => (
                    <SelectItem key={i} value={String(i)} className="text-sm">{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('boundariesCard.quietHours.from')}</span>
              <Select value={newStart} onValueChange={setNewStart}>
                <SelectTrigger className="w-28 h-11 text-sm" aria-label={t('boundariesCard.quietHours.from')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {TIME_OPTIONS.map(t => <SelectItem key={t} value={t} className="text-sm">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('boundariesCard.quietHours.to')}</span>
              <Select value={newEnd} onValueChange={setNewEnd}>
                <SelectTrigger className="w-28 h-11 text-sm" aria-label={t('boundariesCard.quietHours.to')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {TIME_OPTIONS.map(t => <SelectItem key={t} value={t} className="text-sm">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" onClick={addSlot} disabled={savingSlot} className="gap-1.5 h-11">
              {savingSlot ? <BrandLoader className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              {say('Add')}
            </Button>
          </div>

          {/* Slot list */}
          {loadingSlots ? (
            <div className="flex items-center justify-center py-4">
              <BrandLoader className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : slotsFailed && slots.length === 0 ? (
            <LoadFailed onRetry={() => { void fetchSlots(); }} />
          ) : slots.length === 0 ? (
            <div className="text-center py-6 text-sm text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p>{say('No hours yet')}</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {slots.map(slot => (
                <div key={slot.id} className="flex items-center justify-between py-2.5 gap-3">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={slot.is_active ? 'default' : 'secondary'}
                      className="text-[10px] px-1.5 py-0 cursor-pointer"
                      onClick={() => toggleSlotActive(slot.id, slot.is_active)}
                    >
                      {slot.is_active ? t('availability.active') : t('availability.inactive')}
                    </Badge>
                    <span className="text-sm font-medium">{DAYS[slot.day_of_week]}</span>
                    <span className="text-sm text-muted-foreground">{slot.start_time.slice(0, 5)}–{slot.end_time.slice(0, 5)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => removeSlot(slot.id)}
                    aria-label={t('availability.remove')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
