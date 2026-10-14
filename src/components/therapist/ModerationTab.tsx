import { useState, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { SUPPORT_EMAIL } from '@/components/shared/SupportLink';
import { Users, Calendar, Clock, Video, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { isToday, isTomorrow, addDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
interface Assignment {
  id: string;
  circle_id: string;
  rate_per_session: number;
  currency: string;
  status: string;
  circle?: {
    id: string;
    title: string;
    topic: string;
    day_of_week: number | null;
    start_time: string | null;
    meeting_link: string | null;
  };
}

interface ModeratorSession {
  id: string;
  session_date: string;
  duration_minutes: number | null;
  attendee_count: number | null;
  rate_applied: number;
  status: string;
  notes: string | null;
  circle?: {
    title: string;
  };
}

interface Earnings {
  pending_sessions: number;
  pending_amount: number;
  approved_sessions: number;
  approved_amount: number;
  paid_sessions: number;
  paid_amount: number;
}

export function ModerationTab() {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<ModeratorSession[]>([]);
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [sessionDate, setSessionDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [sessionDuration, setSessionDuration] = useState('60');
  const [sessionAttendees, setSessionAttendees] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    
    const { data: assignmentsData } = await supabase
      .from('circle_moderator_assignments')
      .select('id, circle_id, rate_per_session, currency, status')
      .eq('therapist_user_id', user.id)
      .eq('status', 'active');
    
    if (assignmentsData && assignmentsData.length > 0) {
      const enrichedAssignments: Assignment[] = [];
      for (const assignment of assignmentsData) {
        const { data: meetingLink } = await supabase
          .rpc('get_circle_meeting_link', { _circle_id: assignment.circle_id });
        
        const { data: circleData } = await supabase
          .from('circles')
          .select('id, title, topic, day_of_week, start_time')
          .eq('id', assignment.circle_id)
          .single();
        
        enrichedAssignments.push({
          ...assignment,
          circle: circleData ? { ...circleData, meeting_link: meetingLink } : undefined,
        });
      }
      setAssignments(enrichedAssignments);
    }
    
    const { data: sessionsData } = await supabase
      .from('moderator_sessions')
      .select('id, session_date, duration_minutes, attendee_count, rate_applied, status, notes, circle_id')
      .eq('therapist_user_id', user.id)
      .order('session_date', { ascending: false })
      .limit(20);
    
    if (sessionsData) {
      const enrichedSessions: ModeratorSession[] = [];
      for (const session of sessionsData) {
        const { data: circleData } = await supabase
          .from('circles')
          .select('title')
          .eq('id', session.circle_id)
          .single();
        
        enrichedSessions.push({
          ...session,
          circle: circleData || undefined,
        });
      }
      setSessions(enrichedSessions);
    }
    
    const { data: earningsData } = await supabase
      .rpc('get_therapist_earnings', { p_therapist_id: user.id });
    
    if (earningsData && earningsData.length > 0) {
      setEarnings(earningsData[0]);
    }
    
    setLoading(false);
  };

  const handleLogSession = async () => {
    if (!selectedAssignment || !user) return;
    
    setLogging(true);
    
    const { error } = await supabase
      .from('moderator_sessions')
      .insert({
        assignment_id: selectedAssignment.id,
        therapist_user_id: user.id,
        circle_id: selectedAssignment.circle_id,
        session_date: sessionDate,
        duration_minutes: parseInt(sessionDuration) || null,
        attendee_count: sessionAttendees ? parseInt(sessionAttendees) : null,
        rate_applied: selectedAssignment.rate_per_session,
        notes: sessionNotes.trim() || null,
      });
    
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(t('moderation.sessionLogged'));
      setLogDialogOpen(false);
      resetSessionForm();
      fetchData();
    }
    
    setLogging(false);
  };

  const resetSessionForm = () => {
    setSelectedAssignment(null);
    setSessionDate(format(new Date(), 'yyyy-MM-dd'));
    setSessionDuration('60');
    setSessionAttendees('');
    setSessionNotes('');
  };

  const openLogDialog = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setLogDialogOpen(true);
  };

  const handleJoinMeeting = (link: string | null | undefined) => {
    if (link) {
      window.open(link, '_blank');
    }
  };

  const getDayName = (day: number | null) => {
    if (day === null) return '';
    const days = [
      t('availability.days.0'),
      t('availability.days.1'),
      t('availability.days.2'),
      t('availability.days.3'),
      t('availability.days.4'),
      t('availability.days.5'),
      t('availability.days.6'),
    ];
    return days[day] || '';
  };

  const getNextSessionDate = (dayOfWeek: number | null, startTime: string | null) => {
    if (dayOfWeek === null) return null;
    const today = new Date();
    const todayDay = today.getDay();
    let daysUntil = dayOfWeek - todayDay;
    if (daysUntil < 0) daysUntil += 7;
    if (daysUntil === 0) {
      // "Today" only holds until the scheduled time actually passes —
      // otherwise this kept reading "Today at 9:00 AM" all evening after
      // a 9am circle had already met.
      if (startTime) {
        const [h, m] = startTime.split(':').map((n) => parseInt(n, 10));
        const scheduled = new Date(today);
        scheduled.setHours(h, m, 0, 0);
        if (scheduled.getTime() <= today.getTime()) daysUntil = 7;
      }
      if (daysUntil === 0) return today;
    }
    return addDays(today, daysUntil);
  };

  const formatNextSession = (dayOfWeek: number | null, startTime: string | null) => {
    const nextDate = getNextSessionDate(dayOfWeek, startTime);
    if (!nextDate) return t('moderation.scheduleNotSet');
    
    let result = '';
    if (isToday(nextDate)) {
      result = t('moderation.today');
    } else if (isTomorrow(nextDate)) {
      result = t('moderation.tomorrow');
    } else {
      result = format(nextDate, 'EEEE, MMM d');
    }
    
    if (startTime) {
      const [hours, minutes] = startTime.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      result += ` ${t('moderation.at')} ${hour12}:${minutes} ${ampm}`;
    }
    
    return result;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="border-amber-500 text-amber-600">{t('moderation.statusPending')}</Badge>;
      case 'approved':
        return <Badge className="bg-blue-500">{t('moderation.statusApproved')}</Badge>;
      case 'paid':
        return <Badge className="bg-emerald-500">{t('moderation.statusPaid')}</Badge>;
      case 'rejected':
        return <Badge variant="destructive">{t('moderation.statusRejected')}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          {t('moderation.loading')}
        </CardContent>
      </Card>
    );
  }

  if (assignments.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('moderation.noAssignmentsTitle')}</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            <Trans
              t={t}
              i18nKey="moderation.noAssignmentsDesc"
              components={{
                1: (
                  <a
                    href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Becoming a paid moderator')}`}
                    className="text-primary underline underline-offset-4 hover:text-primary/80"
                  />
                ),
              }}
            />
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Earnings Overview */}
      {earnings && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-amber-500">
                £{Number(earnings.pending_amount || 0).toFixed(0)}
              </div>
              <div className="text-sm text-muted-foreground">
                {earnings.pending_sessions || 0} {t('moderation.earningsPending')}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-blue-500">
                £{Number(earnings.approved_amount || 0).toFixed(0)}
              </div>
              <div className="text-sm text-muted-foreground">
                {earnings.approved_sessions || 0} {t('moderation.earningsApproved')}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-emerald-500">
                £{Number(earnings.paid_amount || 0).toFixed(0)}
              </div>
              <div className="text-sm text-muted-foreground">
                {earnings.paid_sessions || 0} {t('moderation.earningsPaid')}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <div className="text-2xl font-bold text-primary">
                £{(Number(earnings.pending_amount || 0) + Number(earnings.approved_amount || 0) + Number(earnings.paid_amount || 0)).toFixed(0)}
              </div>
              <div className="text-sm text-muted-foreground">{t('moderation.totalEarned')}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Assigned Circles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            {t('moderation.myCircles')}
          </CardTitle>
          <CardDescription>
            {t('moderation.myCirclesDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {assignments.map(assignment => (
            <div 
              key={assignment.id}
              className="p-4 border border-border rounded-lg space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">
                    {assignment.circle?.title || t('moderation.unknownCircle')}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {assignment.circle?.topic}
                  </p>
                </div>
                <Badge variant="secondary">
                  £{Number(assignment.rate_per_session).toFixed(2)}/{t('moderation.perSession')}
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {getDayName(assignment.circle?.day_of_week ?? null)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatNextSession(assignment.circle?.day_of_week ?? null, assignment.circle?.start_time ?? null)}
                </span>
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                {assignment.circle?.meeting_link && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleJoinMeeting(assignment.circle?.meeting_link)}
                  >
                    <Video className="h-4 w-4 mr-2" />
                    {t('moderation.joinMeeting')}
                  </Button>
                )}
                <Button 
                  size="sm"
                  onClick={() => openLogDialog(assignment)}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {t('moderation.logSession')}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-muted-foreground" />
            {t('moderation.sessionHistory')}
          </CardTitle>
          <CardDescription>
            {t('moderation.sessionHistoryDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">
              {t('moderation.noSessionsLogged')}
            </p>
          ) : (
            <div className="space-y-3">
              {sessions.map(session => (
                <div 
                  key={session.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      {session.status === 'paid' ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      ) : session.status === 'approved' ? (
                        <CheckCircle2 className="h-5 w-5 text-blue-500" />
                      ) : session.status === 'rejected' ? (
                        <AlertCircle className="h-5 w-5 text-destructive" />
                      ) : (
                        <Clock className="h-5 w-5 text-amber-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{session.circle?.title || t('moderation.circleSession')}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(session.session_date), 'MMM d, yyyy')}
                        {session.duration_minutes && ` • ${session.duration_minutes} ${t('moderation.min')}`}
                        {session.attendee_count && ` • ${session.attendee_count} ${t('moderation.attendees')}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">£{Number(session.rate_applied).toFixed(2)}</span>
                    {getStatusBadge(session.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Log Session Dialog */}
      <Dialog open={logDialogOpen} onOpenChange={setLogDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('moderation.logDialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('moderation.logDialogDesc', { circle: selectedAssignment?.circle?.title })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('moderation.sessionDate')}</Label>
              <Input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                max={format(new Date(), 'yyyy-MM-dd')}
              />
            </div>
            
            <div className="space-y-2">
              <Label>{t('moderation.duration')}</Label>
              <Select value={sessionDuration} onValueChange={setSessionDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 {t('moderation.minutes')}</SelectItem>
                  <SelectItem value="45">45 {t('moderation.minutes')}</SelectItem>
                  <SelectItem value="60">60 {t('moderation.minutes')}</SelectItem>
                  <SelectItem value="75">75 {t('moderation.minutes')}</SelectItem>
                  <SelectItem value="90">90 {t('moderation.minutes')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>{t('moderation.attendeesLabel')}</Label>
              <Input
                type="number"
                min="0"
                value={sessionAttendees}
                onChange={(e) => setSessionAttendees(e.target.value)}
                placeholder={t('moderation.attendeesPlaceholder')}
              />
            </div>
            
            <div className="space-y-2">
              <Label>{t('moderation.sessionNotesLabel')}</Label>
              <Textarea
                placeholder={t('moderation.sessionNotesPlaceholder')}
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="p-3 bg-muted rounded-lg text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t('moderation.rateForSession')}</span>
                <span className="font-semibold">
                  £{Number(selectedAssignment?.rate_per_session || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogDialogOpen(false)}>
              {t('clients.cancel')}
            </Button>
            <Button onClick={handleLogSession} disabled={logging || !sessionDate}>
              {logging ? t('moderation.submitting') : t('moderation.submitApproval')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
