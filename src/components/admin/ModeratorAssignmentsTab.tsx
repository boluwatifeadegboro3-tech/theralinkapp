import { useState, useEffect } from 'react';
import { Users, PoundSterling, CheckCircle2, Clock, XCircle, Pause, Play } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';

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

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch circles
    const { data: circlesData } = await supabase
      .from('circles')
      .select('id, title, topic, day_of_week, start_time, circle_label')
      .order('title');
    if (circlesData) setCircles(circlesData);
    
    // Fetch therapists (users with therapist role)
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'therapist');
    
    if (roleData && roleData.length > 0) {
      const therapistIds = roleData.map(r => r.user_id);
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, email, nickname')
        .in('id', therapistIds);
      if (profilesData) setTherapists(profilesData);
    }
    
    // Fetch assignments
    const { data: assignmentsData } = await supabase
      .from('circle_moderator_assignments')
      .select('*')
      .order('assigned_at', { ascending: false });
    
    if (assignmentsData) {
      const enrichedAssignments: Assignment[] = [];
      for (const assignment of assignmentsData) {
        const circle = circlesData?.find(c => c.id === assignment.circle_id);
        const { data: therapistProfile } = await supabase
          .from('profiles')
          .select('id, email, nickname')
          .eq('id', assignment.therapist_user_id)
          .single();
        
        enrichedAssignments.push({
          ...assignment,
          circle,
          therapist: therapistProfile || undefined,
        });
      }
      setAssignments(enrichedAssignments);
    }
    
    // Fetch pending sessions
    const { data: sessionsData } = await supabase
      .from('moderator_sessions')
      .select('*')
      .in('status', ['pending', 'approved'])
      .order('session_date', { ascending: false });
    
    if (sessionsData) {
      const enrichedSessions: ModeratorSession[] = [];
      for (const session of sessionsData) {
        const circle = circlesData?.find(c => c.id === session.circle_id);
        const { data: therapistProfile } = await supabase
          .from('profiles')
          .select('id, email, nickname')
          .eq('id', session.therapist_user_id)
          .single();
        
        enrichedSessions.push({
          ...session,
          circle,
          therapist: therapistProfile || undefined,
        });
      }
      setSessions(enrichedSessions);
    }
    
    // Fetch payouts
    const { data: payoutsData } = await supabase
      .from('moderator_payouts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (payoutsData) {
      const enrichedPayouts: Payout[] = [];
      for (const payout of payoutsData) {
        const { data: therapistProfile } = await supabase
          .from('profiles')
          .select('id, email, nickname')
          .eq('id', payout.therapist_user_id)
          .single();
        
        enrichedPayouts.push({
          ...payout,
          therapist: therapistProfile || undefined,
        });
      }
      setPayouts(enrichedPayouts);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchData run after its awaited Supabase calls resolve, not synchronously in this effect
    fetchData();
  }, []);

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
      .update({ status: newStatus })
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-emerald-500">{t('moderatorAssignments.statusActive')}</Badge>;
      case 'paused':
        return <Badge variant="secondary">{t('moderatorAssignments.statusPaused')}</Badge>;
      case 'terminated':
        return <Badge variant="destructive">{t('moderatorAssignments.statusTerminated')}</Badge>;
      case 'pending':
        return <Badge variant="outline" className="border-amber-500 text-amber-600">{t('moderatorAssignments.statusPending')}</Badge>;
      case 'approved':
        return <Badge className="bg-blue-500">{t('moderatorAssignments.statusApproved')}</Badge>;
      case 'paid':
        return <Badge className="bg-emerald-500">{t('moderatorAssignments.statusPaid')}</Badge>;
      case 'completed':
        return <Badge className="bg-emerald-500">{t('moderatorAssignments.statusCompleted')}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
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

  const pendingSessions = sessions.filter(s => s.status === 'pending');
  const approvedSessions = sessions.filter(s => s.status === 'approved');

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          {t('moderatorAssignments.loading')}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-primary">
              {assignments.filter(a => a.status === 'active').length}
            </div>
            <div className="text-sm text-muted-foreground">{t('moderatorAssignments.statActiveAssignments')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-amber-500">{pendingSessions.length}</div>
            <div className="text-sm text-muted-foreground">{t('moderatorAssignments.statPendingSessions')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-blue-500">{approvedSessions.length}</div>
            <div className="text-sm text-muted-foreground">{t('moderatorAssignments.statReadyForPayout')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-3xl font-bold text-emerald-500">
              £{approvedSessions.reduce((sum, s) => sum + Number(s.rate_applied), 0).toFixed(0)}
            </div>
            <div className="text-sm text-muted-foreground">{t('moderatorAssignments.statPendingPayouts')}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assignments" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="assignments">{t('moderatorAssignments.tabAssignments')}</TabsTrigger>
            <TabsTrigger value="sessions">
              {t('moderatorAssignments.tabSessions')}
              {pendingSessions.length > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 text-xs flex items-center justify-center">
                  {pendingSessions.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="payouts">{t('moderatorAssignments.tabPayouts')}</TabsTrigger>
          </TabsList>

          <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Users className="h-4 w-4 mr-2" />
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
                  <div className="relative">
                    <PoundSterling className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="moderator-assignment-rate"
                      type="number"
                      step="0.01"
                      min="0"
                      value={newRate}
                      onChange={(e) => setNewRate(e.target.value)}
                      className="pl-9"
                    />
                  </div>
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
        </div>

        {/* Assignments Tab */}
        <TabsContent value="assignments">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                {t('moderatorAssignments.assignmentsCardTitle')}
              </CardTitle>
              <CardDescription>
                {t('moderatorAssignments.assignmentsCardDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {assignments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {t('moderatorAssignments.noAssignmentsYet')}
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('moderatorAssignments.colCircle')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colTherapist')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colRate')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colStatus')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colAssigned')}</TableHead>
                      <TableHead className="text-right">{t('moderatorAssignments.colActions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map(assignment => (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{assignment.circle?.circle_label ? `[${assignment.circle.circle_label}] ` : ''}{assignment.circle?.title || t('moderatorAssignments.unknown')}</p>
                            <p className="text-sm text-muted-foreground">
                              {getDayName(assignment.circle?.day_of_week ?? null)}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {assignment.therapist?.nickname || assignment.therapist?.email || t('moderatorAssignments.unknown')}
                        </TableCell>
                        <TableCell>£{Number(assignment.rate_per_session).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(assignment.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(assignment.assigned_at), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {assignment.status !== 'terminated' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleToggleStatus(assignment.id, assignment.status)}
                                  aria-label={assignment.status === 'active'
                                    ? t('moderatorAssignments.pauseAssignmentAria')
                                    : t('moderatorAssignments.resumeAssignmentAria')}
                                >
                                  {assignment.status === 'active' ? (
                                    <Pause className="h-4 w-4" />
                                  ) : (
                                    <Play className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => handleTerminateAssignment(assignment.id)}
                                  aria-label={t('moderatorAssignments.terminateAssignmentAria')}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                {t('moderatorAssignments.sessionsCardTitle')}
              </CardTitle>
              <CardDescription>
                {t('moderatorAssignments.sessionsCardDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {t('moderatorAssignments.noSessionsYet')}
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('moderatorAssignments.colDate')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colCircle')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colTherapist')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colDuration')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colAttendees')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colAmount')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colStatus')}</TableHead>
                      <TableHead className="text-right">{t('moderatorAssignments.colActions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map(session => (
                      <TableRow key={session.id}>
                        <TableCell>
                          {format(new Date(session.session_date), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>{session.circle?.circle_label ? `[${session.circle.circle_label}] ` : ''}{session.circle?.title || t('moderatorAssignments.unknown')}</TableCell>
                        <TableCell>
                          {session.therapist?.nickname || session.therapist?.email || t('moderatorAssignments.unknown')}
                        </TableCell>
                        <TableCell>{session.duration_minutes || '-'} {t('moderatorAssignments.minutesSuffix')}</TableCell>
                        <TableCell>{session.attendee_count || '-'}</TableCell>
                        <TableCell>£{Number(session.rate_applied).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(session.status)}</TableCell>
                        <TableCell className="text-right">
                          {session.status === 'pending' && (
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-emerald-600 hover:text-emerald-700"
                                onClick={() => handleApproveSession(session.id)}
                                aria-label={t('moderatorAssignments.approveSessionAria')}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleRejectSession(session.id)}
                                aria-label={t('moderatorAssignments.rejectSessionAria')}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payouts Tab */}
        <TabsContent value="payouts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PoundSterling className="h-5 w-5 text-emerald-500" />
                {t('moderatorAssignments.payoutsCardTitle')}
              </CardTitle>
              <CardDescription>
                {t('moderatorAssignments.payoutsCardDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {payouts.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {t('moderatorAssignments.noPayoutsYet')}
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('moderatorAssignments.colTherapist')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colPeriod')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colSessions')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colAmount')}</TableHead>
                      <TableHead>{t('moderatorAssignments.colStatus')}</TableHead>
                      <TableHead className="text-right">{t('moderatorAssignments.colActions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payouts.map(payout => (
                      <TableRow key={payout.id}>
                        <TableCell>
                          {payout.therapist?.nickname || payout.therapist?.email || t('moderatorAssignments.unknown')}
                        </TableCell>
                        <TableCell className="text-sm">
                          {format(new Date(payout.period_start), 'MMM d')} - {format(new Date(payout.period_end), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>{payout.total_sessions}</TableCell>
                        <TableCell>£{Number(payout.total_amount).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(payout.status)}</TableCell>
                        <TableCell className="text-right">
                          {payout.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkPaid(payout.id)}
                            >
                              {t('moderatorAssignments.markPaidBtn')}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
