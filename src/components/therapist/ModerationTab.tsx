import { useState, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { SUPPORT_EMAIL } from '@/components/shared/SupportLink';
import { Users, Calendar, Clock, Video, FileText, CheckCircle2, AlertCircle, Flag, Wallet, ChevronDown, ChevronUp, Send } from 'lucide-react';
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
import { toast } from '@/hooks/use-toast';
import { isToday, isTomorrow, addDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { isPaidModeratorEligible } from '@/lib/therapistSubscription';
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

interface CircleMember {
  id: string;
  user_id: string;
  status: string | null;
  joined_at: string | null;
  nickname: string | null;
}

interface ModerationReport {
  id: string;
  incident_type: string;
  notes: string | null;
  created_at: string | null;
  moderator_user_id: string | null;
  reporter_nickname: string | null;
}

interface Payout {
  id: string;
  period_start: string;
  period_end: string;
  total_amount: number;
  total_sessions: number;
  currency: string;
  status: string;
  processed_at: string | null;
}

export function ModerationTab() {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const { status: subStatus, loading: subLoading, createCheckout, checkoutLoading } = useTherapistSubscription();
  const qualifiesForPaidModeration = isPaidModeratorEligible(subStatus?.tier);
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

  const [expandedPanel, setExpandedPanel] = useState<{ circleId: string; panel: 'members' | 'reports' } | null>(null);
  const [members, setMembers] = useState<Record<string, CircleMember[]>>({});
  const [reports, setReports] = useState<Record<string, ModerationReport[]>>({});
  const [panelLoading, setPanelLoading] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [submittingNote, setSubmittingNote] = useState(false);
  const [payouts, setPayouts] = useState<Payout[]>([]);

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

    const { data: payoutsData } = await supabase
      .from('moderator_payouts')
      .select('id, period_start, period_end, total_amount, total_sessions, currency, status, processed_at')
      .eq('therapist_user_id', user.id)
      .order('period_start', { ascending: false });
    setPayouts(payoutsData ?? []);

    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchData run after its awaited Supabase calls resolve, not synchronously in this effect
      fetchData();
    }
  }, [user]);

  const fetchMembers = async (circleId: string) => {
    setPanelLoading(true);
    const { data } = await supabase
      .from('circle_members')
      .select('id, user_id, status, joined_at')
      .eq('circle_id', circleId)
      .order('joined_at', { ascending: false });
    const rows = data ?? [];
    const userIds = rows.map((r) => r.user_id);
    const { data: profiles } = userIds.length
      ? await supabase.from('profiles').select('id, nickname').in('id', userIds)
      : { data: [] as { id: string; nickname: string | null }[] };
    const nameById = new Map((profiles ?? []).map((p) => [p.id, p.nickname]));
    setMembers((prev) => ({
      ...prev,
      [circleId]: rows.map((r) => ({ ...r, nickname: nameById.get(r.user_id) ?? null })),
    }));
    setPanelLoading(false);
  };

  const fetchReports = async (circleId: string) => {
    setPanelLoading(true);
    const { data } = await supabase
      .from('moderation_logs')
      .select('id, incident_type, notes, created_at, moderator_user_id, reporter_user_id')
      .eq('circle_id', circleId)
      .order('created_at', { ascending: false });
    const rows = data ?? [];
    const reporterIds = [...new Set(rows.map((r) => r.reporter_user_id).filter((id): id is string => !!id))];
    const { data: profiles } = reporterIds.length
      ? await supabase.from('profiles').select('id, nickname').in('id', reporterIds)
      : { data: [] as { id: string; nickname: string | null }[] };
    const nameById = new Map((profiles ?? []).map((p) => [p.id, p.nickname]));
    setReports((prev) => ({
      ...prev,
      [circleId]: rows.map((r) => ({
        id: r.id,
        incident_type: r.incident_type,
        notes: r.notes,
        created_at: r.created_at,
        moderator_user_id: r.moderator_user_id,
        reporter_nickname: r.reporter_user_id ? nameById.get(r.reporter_user_id) ?? null : null,
      })),
    }));
    setPanelLoading(false);
  };

  const togglePanel = async (circleId: string, panel: 'members' | 'reports') => {
    if (expandedPanel?.circleId === circleId && expandedPanel.panel === panel) {
      setExpandedPanel(null);
      return;
    }
    setExpandedPanel({ circleId, panel });
    if (panel === 'members' && !members[circleId]) await fetchMembers(circleId);
    if (panel === 'reports' && !reports[circleId]) await fetchReports(circleId);
  };

  const submitNote = async (circleId: string) => {
    if (!user) return;
    const text = (noteDrafts[circleId] ?? '').trim();
    if (!text) return;
    setSubmittingNote(true);
    const { error } = await supabase.from('moderation_logs').insert({
      circle_id: circleId,
      moderator_user_id: user.id,
      incident_type: 'other',
      notes: text,
    });
    setSubmittingNote(false);
    if (error) {
      toast({ title: error.message, variant: 'destructive' });
      return;
    }
    setNoteDrafts((prev) => ({ ...prev, [circleId]: '' }));
    await fetchReports(circleId);
    toast({ title: t('moderation.noteLogged') });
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
      toast({ title: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('moderation.sessionLogged') });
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
    
    let result: string;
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

  if (assignments.length === 0 && !subLoading && !qualifiesForPaidModeration) {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <Users className="h-12 w-12 text-muted-foreground mx-auto" />
          <Badge variant="outline">{t('moderation.proOnlyBadge', 'Pro plan')}</Badge>
          <h3 className="text-lg font-semibold">{t('moderation.proOnlyTitle', 'The paid moderator programme is for Pro therapists')}</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            {t('moderation.proOnlyDesc', 'Paid moderators lead structured peer support circles and are paid for each approved session. To qualify, you need an active Pro plan.')}
          </p>
          <Button onClick={() => createCheckout('pro', 'monthly')} disabled={checkoutLoading}>
            {t('moderation.upgradeToPro', 'Upgrade to Pro')}
          </Button>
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
              
              <div className="flex items-center gap-2 pt-2 flex-wrap">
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
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => togglePanel(assignment.circle_id, 'members')}
                >
                  <Users className="h-4 w-4 mr-2" />
                  {t('moderation.viewMembers')}
                  {expandedPanel?.circleId === assignment.circle_id && expandedPanel.panel === 'members'
                    ? <ChevronUp className="h-3.5 w-3.5 ml-1" />
                    : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => togglePanel(assignment.circle_id, 'reports')}
                >
                  <Flag className="h-4 w-4 mr-2" />
                  {t('moderation.viewReports')}
                  {expandedPanel?.circleId === assignment.circle_id && expandedPanel.panel === 'reports'
                    ? <ChevronUp className="h-3.5 w-3.5 ml-1" />
                    : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
                </Button>
              </div>

              {expandedPanel?.circleId === assignment.circle_id && expandedPanel.panel === 'members' && (
                <div className="pt-2 border-t border-border mt-2">
                  {panelLoading && !members[assignment.circle_id] ? (
                    <p className="text-sm text-muted-foreground py-2">{t('moderation.loading')}</p>
                  ) : (members[assignment.circle_id]?.length ?? 0) === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">{t('moderation.noMembers')}</p>
                  ) : (
                    <ul className="space-y-1.5 pt-2">
                      {members[assignment.circle_id]!.map((m) => (
                        <li key={m.id} className="flex items-center justify-between text-sm">
                          <span className="text-foreground">{m.nickname || t('moderation.anonymousMember')}</span>
                          <span className="text-xs text-muted-foreground">
                            {m.status === 'active' ? t('moderation.memberActive') : m.status || ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {expandedPanel?.circleId === assignment.circle_id && expandedPanel.panel === 'reports' && (
                <div className="pt-2 border-t border-border mt-2 space-y-3">
                  {panelLoading && !reports[assignment.circle_id] ? (
                    <p className="text-sm text-muted-foreground py-2">{t('moderation.loading')}</p>
                  ) : (reports[assignment.circle_id]?.length ?? 0) === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">{t('moderation.noReports')}</p>
                  ) : (
                    <ul className="space-y-2 pt-2">
                      {reports[assignment.circle_id]!.map((r) => (
                        <li key={r.id} className="p-2.5 rounded-lg bg-muted/50 text-sm">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline" className="text-xs">{t(`moderation.incidentType.${r.incident_type}`)}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {r.created_at ? format(new Date(r.created_at), 'MMM d, yyyy') : ''}
                            </span>
                          </div>
                          {r.notes && <p className="text-foreground/90">{r.notes}</p>}
                          <p className="text-xs text-muted-foreground mt-1">
                            {r.moderator_user_id
                              ? t('moderation.loggedByYou')
                              : t('moderation.reportedBy', { name: r.reporter_nickname || t('moderation.anonymousMember') })}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder={t('moderation.addNotePlaceholder')}
                      value={noteDrafts[assignment.circle_id] ?? ''}
                      onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [assignment.circle_id]: e.target.value }))}
                    />
                    <Button
                      size="sm"
                      disabled={submittingNote || !(noteDrafts[assignment.circle_id] ?? '').trim()}
                      onClick={() => submitNote(assignment.circle_id)}
                      aria-label={t('moderation.submitNoteAria')}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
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

      {/* Payout History */}
      {payouts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-muted-foreground" />
              {t('moderation.payoutHistory')}
            </CardTitle>
            <CardDescription>{t('moderation.payoutHistoryDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {payouts.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <p className="font-medium text-sm">
                    {format(new Date(p.period_start), 'MMM d')} – {format(new Date(p.period_end), 'MMM d, yyyy')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.total_sessions} {t('moderation.sessionsLower')}
                    {p.processed_at ? ` • ${t('moderation.paidOn', { date: format(new Date(p.processed_at), 'MMM d, yyyy') })}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{p.currency === 'GBP' ? '£' : p.currency + ' '}{Number(p.total_amount).toFixed(2)}</span>
                  {getStatusBadge(p.status)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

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
