import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Plus, Trash2, Clock, Inbox } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import type { Client } from './types';
import type { TherapistView } from './TherapistSidebar';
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

interface SessionRequest {
  id: string;
  therapist_client_id: string;
  requested_by: string;
  proposed_time: string;
  status: string;
  client_note: string | null;
  created_at: string;
  clientName?: string;
}

interface TherapistAvailabilityManagerProps {
  activeClients: Client[];
  /** Lets this view hand off to the Requests screen, which is the only place that actually books a session. */
  onNavigate?: (view: TherapistView) => void;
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

export function TherapistAvailabilityManager({ activeClients, onNavigate }: TherapistAvailabilityManagerProps) {
  const say = useSay();
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const daysObj = t('availability.days', { returnObjects: true }) as unknown as Record<string, string>;
  const DAYS = ['0', '1', '2', '3', '4', '5', '6'].map((k) => daysObj[k]);

  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [requests, setRequests] = useState<SessionRequest[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);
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

  const fetchRequests = async () => {
    if (!user) return;
    setLoadingRequests(true);
    // Fetch requests for all active client connections
    const tcIds = activeClients.map(c => c.therapistClientId).filter(Boolean);
    if (tcIds.length === 0) { setLoadingRequests(false); return; }

    const { data } = await (supabase as any)
      .from('session_requests')
      .select('*')
      .in('therapist_client_id', tcIds)
      .order('created_at', { ascending: false });

    if (data) {
      // Attach client names
      const enriched = (data as SessionRequest[]).map(r => {
        const client = activeClients.find(c => c.therapistClientId === r.therapist_client_id);
        return { ...r, clientName: client?.profile.nickname || t('availability.clientFallback') };
      });
      setRequests(enriched);
    }
    setLoadingRequests(false);
  };

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited calls resolve, not synchronously in the effect
    fetchSlots();
    fetchRequests();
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

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const pastRequests = requests.filter(r => r.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Availability Slots */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            {t('availability.title')}
          </CardTitle>
          <CardDescription className="text-xs">{t('availability.description')} {say('In a longer block, they can ask for any hour that fits a session.')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add new slot */}
          <div className="flex flex-wrap gap-2 items-end p-3 bg-muted/40 rounded-lg border">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('availability.day')}</span>
              <Select value={newDay} onValueChange={setNewDay}>
                <SelectTrigger className="w-32 h-8 text-xs" aria-label={t('availability.day')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d, i) => (
                    <SelectItem key={i} value={String(i)} className="text-xs">{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('availability.startTime')}</span>
              <Select value={newStart} onValueChange={setNewStart}>
                <SelectTrigger className="w-24 h-8 text-xs" aria-label={t('availability.startTime')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {TIME_OPTIONS.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('availability.endTime')}</span>
              <Select value={newEnd} onValueChange={setNewEnd}>
                <SelectTrigger className="w-24 h-8 text-xs" aria-label={t('availability.endTime')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {TIME_OPTIONS.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" onClick={addSlot} disabled={savingSlot} className="gap-1.5 h-8">
              {savingSlot ? <BrandLoader className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              {t('availability.addSlot')}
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
              <p>{t('availability.noSlots')}</p>
              <p className="text-xs mt-1">{t('availability.noSlotsDesc')}</p>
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
                    <span className="text-sm text-muted-foreground">{slot.start_time.slice(0, 5)}, {slot.end_time.slice(0, 5)}</span>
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

      {/* Session Requests — read-only summary; confirm/decline happens on the
          Requests screen, which is the only place that actually books the
          video session alongside updating the request status. */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              {t('availability.requests.title')}
            </CardTitle>
            {onNavigate && (
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 h-7 text-xs"
                onClick={() => onNavigate('requests')}
              >
                <Inbox className="h-3.5 w-3.5" />
                {say('See all requests')}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {loadingRequests ? (
            <div className="flex items-center justify-center py-4">
              <BrandLoader className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {pendingRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">{t('availability.requests.noRequests')}</p>
              ) : (
                pendingRequests.map(req => (
                  <div key={req.id} className="p-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/40 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{t('availability.requests.from', { name: req.clientName })}</p>
                        <p className="text-xs text-muted-foreground">
                          {t('availability.requests.proposed', {
                            time: format(new Date(req.proposed_time), 'EEE d MMM yyyy, HH:mm')
                          })}
                        </p>
                        {req.client_note && (
                          <p className="text-xs text-muted-foreground mt-1 italic">
                            {t('availability.requests.note', { note: req.client_note })}
                          </p>
                        )}
                      </div>
                      <Badge variant="outline" className="text-[10px] border-amber-400 text-amber-600 shrink-0">
                        {t('availability.requests.pending')}
                      </Badge>
                    </div>
                    {onNavigate && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 h-7 text-xs px-2 -ml-2"
                        onClick={() => onNavigate('requests')}
                      >
                        {say('Respond in Requests →')}
                      </Button>
                    )}
                  </div>
                ))
              )}

              {pastRequests.length > 0 && (
                <>
                  <Separator />
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{say('Past Requests')}</p>
                  {pastRequests.slice(0, 5).map(req => (
                    <div key={req.id} className="flex items-center justify-between py-2 gap-3 text-sm border-b border-border last:border-0">
                      <span className="text-muted-foreground truncate">{req.clientName}. {format(new Date(req.proposed_time), 'd MMM HH:mm')}</span>
                      <Badge
                        variant={req.status === 'confirmed' ? 'default' : 'secondary'}
                        className="text-[10px] shrink-0"
                      >
                        {t(`availability.requests.${req.status}` as any) || req.status}
                      </Badge>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
