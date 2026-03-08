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
import { Calendar, Plus, Trash2, CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import type { Client } from './types';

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
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TIME_OPTIONS: string[] = [];
for (let h = 6; h <= 21; h++) {
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:00`);
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:30`);
}

export function TherapistAvailabilityManager({ activeClients }: TherapistAvailabilityManagerProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();

  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [requests, setRequests] = useState<SessionRequest[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [savingSlot, setSavingSlot] = useState(false);

  // New slot form state
  const [newDay, setNewDay] = useState<string>('1');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('17:00');

  // Responding to requests
  const [respondingId, setRespondingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchSlots();
    fetchRequests();
  }, [user]);

  const fetchSlots = async () => {
    if (!user) return;
    setLoadingSlots(true);
    const { data } = await (supabase as any)
      .from('therapist_availability_slots')
      .select('*')
      .eq('therapist_id', user.id)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });
    setSlots((data as AvailabilitySlot[]) || []);
    setLoadingSlots(false);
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
        return { ...r, clientName: client?.profile.nickname || 'Client' };
      });
      setRequests(enriched);
    }
    setLoadingRequests(false);
  };

  const addSlot = async () => {
    if (!user) return;
    if (newStart >= newEnd) {
      toast({ title: 'Invalid time', description: 'End time must be after start time.', variant: 'destructive' });
      return;
    }
    setSavingSlot(true);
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
      toast({ title: 'Error', description: 'Could not save slot.', variant: 'destructive' });
    } else {
      toast({ title: t('availability.saved'), description: '' });
      fetchSlots();
    }
    setSavingSlot(false);
  };

  const removeSlot = async (id: string) => {
    await (supabase as any).from('therapist_availability_slots').delete().eq('id', id);
    setSlots(prev => prev.filter(s => s.id !== id));
  };

  const toggleSlotActive = async (id: string, current: boolean) => {
    await (supabase as any)
      .from('therapist_availability_slots')
      .update({ is_active: !current })
      .eq('id', id);
    setSlots(prev => prev.map(s => s.id === id ? { ...s, is_active: !current } : s));
  };

  const respondToRequest = async (requestId: string, action: 'confirmed' | 'declined', note?: string) => {
    setRespondingId(requestId);
    const { error } = await (supabase as any)
      .from('session_requests')
      .update({ status: action, therapist_note: note || null })
      .eq('id', requestId);

    if (error) {
      toast({ title: 'Error', description: 'Could not update request.', variant: 'destructive' });
    } else {
      toast({
        title: action === 'confirmed' ? 'Session confirmed' : 'Request declined',
        description: action === 'confirmed' ? 'The client will be notified.' : 'The client has been notified.',
      });
      fetchRequests();
    }
    setRespondingId(null);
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
          <CardDescription className="text-xs">{t('availability.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add new slot */}
          <div className="flex flex-wrap gap-2 items-end p-3 bg-muted/40 rounded-lg border">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{t('availability.day')}</span>
              <Select value={newDay} onValueChange={setNewDay}>
                <SelectTrigger className="w-32 h-8 text-xs">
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
                <SelectTrigger className="w-24 h-8 text-xs">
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
                <SelectTrigger className="w-24 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {TIME_OPTIONS.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" onClick={addSlot} disabled={savingSlot} className="gap-1.5 h-8">
              {savingSlot ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              {t('availability.addSlot')}
            </Button>
          </div>

          {/* Slot list */}
          {loadingSlots ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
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
                    <span className="text-sm text-muted-foreground">{slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => removeSlot(slot.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Session Requests */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            {t('availability.requests.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loadingRequests ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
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
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="gap-1.5 h-7 text-xs"
                        onClick={() => respondToRequest(req.id, 'confirmed')}
                        disabled={respondingId === req.id}
                      >
                        {respondingId === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                        {t('availability.requests.confirm')}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 h-7 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                        onClick={() => respondToRequest(req.id, 'declined')}
                        disabled={respondingId === req.id}
                      >
                        <XCircle className="h-3 w-3" />
                        {t('availability.requests.decline')}
                      </Button>
                    </div>
                  </div>
                ))
              )}

              {pastRequests.length > 0 && (
                <>
                  <Separator />
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Past Requests</p>
                  {pastRequests.slice(0, 5).map(req => (
                    <div key={req.id} className="flex items-center justify-between py-2 gap-3 text-sm border-b border-border last:border-0">
                      <span className="text-muted-foreground truncate">{req.clientName} — {format(new Date(req.proposed_time), 'd MMM HH:mm')}</span>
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
