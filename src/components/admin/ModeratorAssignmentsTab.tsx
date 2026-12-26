import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MoreHorizontal } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { AdminList, AdminRow } from './AdminList';
import { AdminTabs } from './AdminTabs';

interface Circle {
  id: string;
  title: string;
  topic: string;
  day_of_week: number | null;
  start_time: string | null;
  circle_label: string | null;
}

interface Therapist {
  id: string;
  email: string;
  nickname: string | null;
}

interface Assignment {
  id: string;
  circle_id: string;
  therapist_user_id: string;
  rate_per_session: number;
  currency: string;
  status: string;
  assigned_at: string;
  notes: string | null;
  circle?: Circle;
  therapist?: Therapist;
}

interface ModeratorSession {
  id: string;
  assignment_id: string;
  therapist_user_id: string;
  circle_id: string;
  session_date: string;
  duration_minutes: number | null;
  attendee_count: number | null;
  rate_applied: number;
  status: string;
  notes: string | null;
  created_at: string;
  therapist?: Therapist;
  circle?: Circle;
}

interface Payout {
  id: string;
  therapist_user_id: string;
  period_start: string;
  period_end: string;
  total_sessions: number;
  total_amount: number;
  currency: string;
  status: string;
  created_at: string;
  therapist?: Therapist;
}

export function ModeratorAssignmentsTab() {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<ModeratorSession[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New assignment form
  const [newCircleId, setNewCircleId] = useState('');
  const [newTherapistId, setNewTherapistId] = useState('');
  const [newRate, setNewRate] = useState('25.00');
  const [newNotes, setNewNotes] = useState('');
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [view, setView] = useState<'assignments' | 'sessions' | 'payouts'>('assignments');
  const [ending, setEnding] = useState<Assignment | null>(null);

  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  const fetchData = async () => {
    setFailed(false);
    const [circleRows, roleRows, assignmentRows, sessionRows, payoutRows] = await Promise.all([
      supabase.from('circles').select('id, title, topic, day_of_week, start_time, circle_label').order('title'),
      supabase.from('user_roles').select('user_id').eq('role', 'therapist'),
      supabase.from('circle_moderator_assignments').select('*').order('assigned_at', { ascending: false }),
      supabase.from('moderator_sessions').select('*').in('status', ['pending', 'approved']).order('session_date', { ascending: false }),
      supabase.from('moderator_payouts').select('*').order('created_at', { ascending: false }),
    ]);
    const roleIds = (roleRows.data ?? []).map((r) => r.user_id);
    const ids = [...new Set([
      ...roleIds,
      ...[...(assignmentRows.data ?? []), ...(sessionRows.data ?? []), ...(payoutRows.data ?? [])].map((r) => r.therapist_user_id),
    ])];
    const people = ids.length
      ? await supabase.from('profiles').select('id, email, nickname').in('id', ids)
      : { data: [] as Therapist[], error: null };

    if ([circleRows, roleRows, assignmentRows, sessionRows, payoutRows, people].some((r) => r.error)) {
      setFailed(true);
      setLoading(false);
      return;
    }
    const circle = (id: string) => circleRows.data?.find((c) => c.id === id);
    const therapist = (id: string) => people.data?.find((p) => p.id === id);
    setCircles(circleRows.data ?? []);
    setTherapists((people.data ?? []).filter((p) => roleIds.includes(p.id)));
    setAssignments((assignmentRows.data ?? []).map((a) => ({ ...a, circle: circle(a.circle_id), therapist: therapist(a.therapist_user_id) })));
    setSessions((sessionRows.data ?? []).map((x) => ({ ...x, circle: circle(x.circle_id), therapist: therapist(x.therapist_user_id) })));
    setPayouts((payoutRows.data ?? []).map((x) => ({ ...x, therapist: therapist(x.therapist_user_id) })));
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads on mount and on "Try again"
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const statusName = (status: string) => ({
    active: t('moderatorAssignments.statusActive'),
    paused: t('moderatorAssignments.statusPaused'),
    terminated: t('moderatorAssignments.statusTerminated'),
    pending: t('moderatorAssignments.statusPending'),
    approved: t('moderatorAssignments.statusApproved'),
    paid: t('moderatorAssignments.statusPaid'),
    completed: t('moderatorAssignments.statusCompleted'),
  }[status] ?? status);

  const sendNotification = async (
    type: 'assignment_created' | 'session_approved' | 'session_rejected',
    data: { therapistId?: string; circleId?: string; rate?: number; sessionId?: string }
  ) => {
    try {
      const { error } = await supabase.functions.invoke('send-moderator-notification', {
        body: { type, ...data },
      });
      if (error) {
        console.error('Failed to send notification:', error);
      }
    } catch (err) {
      console.error('Error sending notification:', err);
    }
  };

  const handleCreateAssignment = async () => {
    if (!newCircleId || !newTherapistId) return;
    
    setAssigning(true);
    
    const rateValue = parseFloat(newRate) || 25.00;
    
    const { error } = await supabase
      .from('circle_moderator_assignments')
      .insert({
        circle_id: newCircleId,
        therapist_user_id: newTherapistId,
        rate_per_session: rateValue,
        notes: newNotes.trim() || null,
      });
    
    if (error) {
      toast({
        title: t('moderatorAssignments.error'),
        description: error.message.includes('unique')
          ? t('moderatorAssignments.toastAlreadyAssigned')
          : error.message,
        variant: 'destructive',
      });
    } else {
      // Send notification email
      await sendNotification('assignment_created', {
        therapistId: newTherapistId,
        circleId: newCircleId,
        rate: rateValue,
      });

      toast({
        title: t('moderatorAssignments.toastAssignmentCreatedTitle'),
        description: t('moderatorAssignments.toastAssignmentCreatedDescription'),
      });
      setNewCircleId('');
      setNewTherapistId('');
      setNewRate('25.00');
      setNewNotes('');
      setAssignDialogOpen(false);
      fetchData();
    }
    
    setAssigning(false);
  };

  const handleToggleStatus = async (assignmentId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    
    const { error } = await supabase
      .from('circle_moderator_assignments')
      .update({ status: statusName(newStatus) })
      .eq('id', assignmentId);
    
    if (error) {
      toast({ title: t('moderatorAssignments.error'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('moderatorAssignments.toastStatusUpdatedTitle'), description: t('moderatorAssignments.toastStatusUpdatedDescription', { status: newStatus }) });
      fetchData();
    }
  };

  const handleTerminateAssignment = async (assignmentId: string) => {
    const { error } = await supabase
      .from('circle_moderator_assignments')
      .update({ status: 'terminated' })
      .eq('id', assignmentId);

    if (error) {
      toast({ title: t('moderatorAssignments.error'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('moderatorAssignments.toastAssignmentTerminatedTitle'), description: t('moderatorAssignments.toastAssignmentTerminatedDescription') });
      fetchData();
    }
  };

  const handleApproveSession = async (sessionId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from('moderator_sessions')
      .update({ 
        status: 'approved',
        approved_at: new Date().toISOString(),
        approved_by: user?.id,
      })
      .eq('id', sessionId);
    
    if (error) {
      toast({ title: t('moderatorAssignments.error'), description: error.message, variant: 'destructive' });
    } else {
      // Send approval notification
      await sendNotification('session_approved', { sessionId });

      toast({ title: t('moderatorAssignments.toastSessionApprovedTitle'), description: t('moderatorAssignments.toastSessionApprovedDescription') });
      fetchData();
    }
  };

  const handleRejectSession = async (sessionId: string) => {
    const { error } = await supabase
      .from('moderator_sessions')
      .update({ status: 'rejected' })
      .eq('id', sessionId);

    if (error) {
      toast({ title: t('moderatorAssignments.error'), description: error.message, variant: 'destructive' });
    } else {
      // Send rejection notification
      await sendNotification('session_rejected', { sessionId });

      toast({ title: t('moderatorAssignments.toastSessionRejectedTitle') });
      fetchData();
    }
  };

  const handleMarkPaid = async (payoutId: string) => {
    const { error } = await supabase
      .from('moderator_payouts')
      .update({ 
        status: 'completed',
        processed_at: new Date().toISOString(),
      })
      .eq('id', payoutId);
    
    if (error) {
      toast({ title: t('moderatorAssignments.error'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('moderatorAssignments.toastPayoutMarkedPaidTitle') });
      fetchData();
    }
  };

  const days = t('moderatorAssignments.days', { returnObjects: true }) as string[];
  const getDayName = (day: number | null) => {
    if (day === null) return '';
    return days[day] || '';
  };

  // Get circles that don't have an active assignment
  const availableCircles = circles.filter(
    c => !assignments.some(a => a.circle_id === c.id && a.status === 'active')
  );

  const pendingSessions = sessions.filter((x) => x.status === 'pending');
  const personName = (p?: Therapist) => p?.nickname || p?.email || t('moderatorAssignments.unknown');
  const circleName = (c?: Circle) => c?.title || t('moderatorAssignments.unknown');
  const money = (amount: number) => `£${Number(amount).toFixed(2)}`;
  const line = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ');
  const none = (text: string) => <p className="px-1 text-[16px] text-muted-foreground">{text}</p>;

  if (failed) return <LoadFailed onRetry={retry} />;
  if (loading) return <BrandLoader />;

  return (
    <>
      <AdminTabs<'assignments' | 'sessions' | 'payouts'>
        id="moderators"
        label={t('moderatorAssignments.assignmentsCardTitle')}
        active={view}
        onChange={setView}
        tabs={[
          { key: 'assignments', label: t('moderatorAssignments.tabAssignments') },
          { key: 'sessions', label: pendingSessions.length ? `${t('moderatorAssignments.tabSessions')} (${pendingSessions.length})` : t('moderatorAssignments.tabSessions') },
          { key: 'payouts', label: t('moderatorAssignments.tabPayouts') },
        ]}
      >
        {view === 'assignments' && (
          <>
          <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button className="mb-6 w-full">
                {t('moderatorAssignments.assignTherapistBtn')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('moderatorAssignments.assignDialogTitle')}</DialogTitle>
                <DialogDescription>
                  {t('moderatorAssignments.assignDialogDescription')}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>{t('moderatorAssignments.circleLabel')}</Label>
                  <Select value={newCircleId} onValueChange={setNewCircleId}>
                    <SelectTrigger aria-label={t('moderatorAssignments.circleLabel')}>
                      <SelectValue placeholder={t('moderatorAssignments.selectCircle')} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCircles.map(circle => (
                        <SelectItem key={circle.id} value={circle.id}>
                          {circle.circle_label ? `[${circle.circle_label}] ` : ''}{circle.title} - {getDayName(circle.day_of_week)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {availableCircles.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      {t('moderatorAssignments.allCirclesAssigned')}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t('moderatorAssignments.therapistLabel')}</Label>
                  <Select value={newTherapistId} onValueChange={setNewTherapistId}>
                    <SelectTrigger aria-label={t('moderatorAssignments.therapistLabel')}>
                      <SelectValue placeholder={t('moderatorAssignments.selectTherapist')} />
                    </SelectTrigger>
                    <SelectContent>
                      {therapists.map(therapist => (
                        <SelectItem key={therapist.id} value={therapist.id}>
                          {therapist.nickname || therapist.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {therapists.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      {t('moderatorAssignments.noTherapistsFound')}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="moderator-assignment-rate">{t('moderatorAssignments.rateLabel')}</Label>
                                      <Input
                      id="moderator-assignment-rate"
                      type="number"
                      step="0.01"
                      min="0"
                      value={newRate}
                      onChange={(e) => setNewRate(e.target.value)}
                    />
                  
                </div>

                <div className="space-y-2">
                  <Label htmlFor="moderator-assignment-notes">{t('moderatorAssignments.notesLabel')}</Label>
                  <Textarea
                    id="moderator-assignment-notes"
                    placeholder={t('moderatorAssignments.notesPlaceholder')}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
                  {t('moderatorAssignments.cancel')}
                </Button>
                <Button
                  onClick={handleCreateAssignment}
                  disabled={assigning || !newCircleId || !newTherapistId}
                >
                  {assigning ? t('moderatorAssignments.assigning') : t('moderatorAssignments.createAssignmentBtn')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
            {assignments.length === 0 ? none(t('moderatorAssignments.noAssignmentsYet')) : (
              <AdminList>
                {assignments.map((a) => (
                  <AdminRow
                    key={a.id}
                    title={circleName(a.circle)}
                    sub={line(personName(a.therapist), getDayName(a.circle?.day_of_week ?? null), money(a.rate_per_session), statusName(a.status))}
                    value={a.status === 'terminated' ? null : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={`${t('moderatorAssignments.colActions')}: ${circleName(a.circle)}`}>
                            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => handleToggleStatus(a.id, a.status)}>
                            {a.status === 'active' ? t('moderatorAssignments.pauseAssignmentAria') : t('moderatorAssignments.resumeAssignmentAria')}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onSelect={() => setEnding(a)}>
                            {t('moderatorAssignments.terminateAssignmentAria')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  />
                ))}
              </AdminList>
            )}
          </>
        )}

        {view === 'sessions' && (sessions.length === 0 ? none(t('moderatorAssignments.noSessionsYet')) : (
          <AdminList>
            {sessions.map((x) => (
              <li key={x.id} className="px-5 py-4">
                <p className="text-[16px] font-semibold text-foreground">{circleName(x.circle)}</p>
                <p className="mt-0.5 text-[14px] text-muted-foreground">
                  {line(personName(x.therapist), format(new Date(x.session_date), 'MMM d, yyyy'), x.duration_minutes && `${x.duration_minutes} ${t('moderatorAssignments.minutesSuffix')}`, x.attendee_count != null && `${t('moderatorAssignments.colAttendees')}: ${x.attendee_count}`)}
                </p>
                <p className="mt-0.5 text-[14px] text-muted-foreground">{line(money(x.rate_applied), statusName(x.status))}</p>
                {x.status === 'pending' && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button onClick={() => handleApproveSession(x.id)}>{t('moderatorAssignments.approveSessionAria')}</Button>
                    <Button variant="outline" onClick={() => handleRejectSession(x.id)}>{t('moderatorAssignments.rejectSessionAria')}</Button>
                  </div>
                )}
              </li>
            ))}
          </AdminList>
        ))}

        {view === 'payouts' && (payouts.length === 0 ? none(t('moderatorAssignments.noPayoutsYet')) : (
          <AdminList>
            {payouts.map((x) => (
              <li key={x.id} className="px-5 py-4">
                <p className="flex justify-between gap-4 text-[16px] font-semibold text-foreground"><span className="min-w-0 break-words">{personName(x.therapist)}</span><span className="tabular-nums">{money(x.total_amount)}</span></p>
                <p className="mt-0.5 text-[14px] text-muted-foreground">
                  {line(`${format(new Date(x.period_start), 'MMM d')} - ${format(new Date(x.period_end), 'MMM d, yyyy')}`, `${t('moderatorAssignments.colSessions')}: ${x.total_sessions}`, statusName(x.status))}
                </p>
                {x.status === 'pending' && (
                  <Button variant="outline" className="mt-4" onClick={() => handleMarkPaid(x.id)}>{t('moderatorAssignments.markPaidBtn')}</Button>
                )}
              </li>
            ))}
          </AdminList>
        ))}
      </AdminTabs>

      <AlertDialog open={!!ending} onOpenChange={(open) => !open && setEnding(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('moderatorAssignments.terminateAssignmentAria')}</AlertDialogTitle>
            <AlertDialogDescription>{ending && line(personName(ending.therapist), circleName(ending.circle))}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('moderatorAssignments.cancel')}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => ending && handleTerminateAssignment(ending.id)}>
              {t('moderatorAssignments.terminateAssignmentAria')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
