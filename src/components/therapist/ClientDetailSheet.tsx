import { CopingPlanEditor } from '@/components/coping/CopingPlanEditor';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { useNavigate } from 'react-router-dom';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, Activity, ClipboardList, FileText, Calendar, MessageCircle, Brain, ClipboardEdit, ShieldCheck, BarChart3, Flag } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ProposeSessionDialog } from './ProposeSessionDialog';
import { SuggestResourceDialog } from './SuggestResourceDialog';
import { FlagConcernDialog } from './FlagConcernDialog';
import { PerClientMessagingToggle } from './PerClientMessagingToggle';
import { ClientPatternDetection } from './ClientPatternDetection';
import { SessionChargesCard } from './SessionChargesCard';
import { BillingDetailsCard } from './BillingDetailsCard';
import { useToast } from '@/hooks/use-toast';
import type { Client } from './types';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';
import { AssessmentTrendChart } from '@/components/assessments';
import type { AssessmentType, ClinicalAssessment, SeverityLevel } from '@/hooks/useClinicalAssessments';

interface AssessmentScore {
  id: string;
  assessment_type: string;
  total_score: number;
  severity: string;
  created_at: string;
}

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  feeling_tags: string[] | null;
  created_at: string;
  reflection_text?: string | null;
}

interface Assignment {
  id: string;
  title: string;
  status: string;
  due_date: string | null;
  assignment_type: string;
}

interface SessionNote {
  id: string;
  session_date: string;
  session_type: string;
  note_content: string;
  key_themes: string[];
}

interface VideoSession {
  id: string;
  scheduled_for: string;
  status: string;
}

interface RiskFlag {
  id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
  checkin_id: string | null;
}

interface IntakeForm {
  presenting_concerns: string | null;
  client_age?: number | null;
  relevant_history: string | null;
  current_medications: string | null;
  safety_considerations: string | null;
  goals_for_therapy: string | null;
  submitted_at: string;
}

interface ClientDetailSheetProps {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChat?: (info: { therapistClientId: string; name: string }) => void;
}

export function ClientDetailSheet({ client, open, onOpenChange, onChat }: ClientDetailSheetProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const { toast } = useToast();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [notes, setNotes] = useState<SessionNote[]>([]);
  const [nextSession, setNextSession] = useState<VideoSession | null>(null);
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [assessmentScores, setAssessmentScores] = useState<AssessmentScore[]>([]);
  const [intakeForm, setIntakeForm] = useState<IntakeForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [proposeOpen, setProposeOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [flagConcernOpen, setFlagConcernOpen] = useState(false);
  const [markingFlagId, setMarkingFlagId] = useState<string | null>(null);

  const clientName = client.profile.nickname || 'Client';

  useEffect(() => {
    if (!open || !user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must show the loading state the instant the sheet opens, before the async fetch below starts
    setLoading(true);

    const fetchAll = async () => {
      try {
      const [checkInsRes, assignmentsRes, allAssignmentsRes, notesRes, sessionsRes, flagsRes, assessRes, intakeRes] = await Promise.all([
        supabase.rpc('get_client_checkins_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: client.client_user_id,
          p_limit: 30,
        }),
        supabase
          .from('therapist_assignments' as any)
          .select('id, title, status, due_date, assignment_type')
          .eq('therapist_id', user.id)
          .eq('client_id', client.client_user_id)
          .neq('status', 'completed')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('therapist_assignments' as any)
          .select('id, status')
          .eq('therapist_id', user.id)
          .eq('client_id', client.client_user_id),
        supabase
          .from('therapist_session_notes')
          .select('id, session_date, session_type, note_content, key_themes')
          .eq('therapist_id', user.id)
          .eq('client_id', client.client_user_id)
          .order('session_date', { ascending: false })
          .limit(3),
        (supabase as any)
          .from('therapist_client_video_sessions')
          .select('id, scheduled_for, status')
          .eq('therapist_client_id', client.therapistClientId)
          .eq('status', 'scheduled')
          .gte('scheduled_for', new Date().toISOString())
          .order('scheduled_for', { ascending: true })
          .limit(1),
        supabase.rpc('get_client_risk_flags_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: client.client_user_id,
        }),
        supabase
          .from('clinical_assessments')
          .select('id, assessment_type, total_score, severity, created_at')
          .eq('user_id', client.client_user_id)
          .order('created_at', { ascending: false })
          .limit(20),
        (supabase as any)
          .from('client_intake_forms')
          .select('presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, submitted_at, client_age')
          .eq('client_user_id', client.client_user_id)
          .order('submitted_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      setCheckIns((checkInsRes.data as CheckIn[]) || []);
      setAssignments((assignmentsRes.data as any[]) || []);
      setAllAssignments((allAssignmentsRes.data as any[]) || []);
      setNotes(((notesRes.data as any[]) || []).map(n => ({
        ...n,
        key_themes: Array.isArray(n.key_themes) ? n.key_themes : [],
      })));
      setNextSession(sessionsRes.data?.[0] || null);
      setRiskFlags(((flagsRes.data as any[]) || []).filter((f: any) => !f.resolved));
      setAssessmentScores((assessRes.data as AssessmentScore[]) || []);
      setIntakeForm((intakeRes.data as IntakeForm | null) ?? null);
      } catch (err) {
        console.error('ClientDetailSheet fetchAll failed', err);
        toast({ title: t('clientDetail.errorTitle'), description: t('clientDetail.loadAllFailedDesc'), variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [open, user, client]);

  // Reuse the same trend-chart component the client's own assessment pages use, so a
  // therapist sees real score history (not just the latest result) for any assessment
  // type the client has retaken.
  const { chartAssessments, trendTypes } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of assessmentScores) counts.set(s.assessment_type, (counts.get(s.assessment_type) || 0) + 1);
    const types = Array.from(counts.entries())
      .filter(([, count]) => count >= 2)
      .map(([type]) => type as AssessmentType);
    const assessments: ClinicalAssessment[] = assessmentScores.map((s) => ({
      id: s.id,
      user_id: client.client_user_id,
      assessment_type: s.assessment_type as AssessmentType,
      total_score: s.total_score,
      severity: s.severity as SeverityLevel,
      responses: [],
      created_at: s.created_at,
    }));
    return { chartAssessments: assessments, trendTypes: types };
  }, [assessmentScores, client.client_user_id]);

  const handleMarkReviewed = async (flagId: string) => {
    setMarkingFlagId(flagId);
    try {
      // Admins can update risk_flags; for therapists we use the edge path via supabase admin
      const { error } = await (supabase as any)
        .from('risk_flags')
        .update({ resolved: true })
        .eq('id', flagId);
      if (error) throw error;
      setRiskFlags(prev => prev.filter(f => f.id !== flagId));
      toast({ title: t('insights.markReviewed') });
    } catch {
      toast({ title: t('common.error', 'Error'), description: t('insights.markReviewedError', 'Could not mark as reviewed.'), variant: 'destructive' });
    } finally {
      setMarkingFlagId(null);
    }
  };

  // Re-pull just the risk-flags list after the therapist flags a new
  // concern (Flag a concern), rather than re-running the whole fetchAll
  // effect, so the rest of the sheet doesn't flash back into its loading
  // state for an unrelated write.
  const refetchRiskFlags = async () => {
    if (!user) return;
    const { data } = await supabase.rpc('get_client_risk_flags_for_therapist', {
      p_therapist_id: user.id,
      p_client_id: client.client_user_id,
    });
    setRiskFlags(((data as any[]) || []).filter((f: any) => !f.resolved));
  };

  const moodIcon = client.moodTrend === 'up'
    ? <TrendingUp className="h-4 w-4 text-[hsl(var(--success,142_70%_45%))]" />
    : client.moodTrend === 'down'
    ? <TrendingDown className="h-4 w-4 text-destructive" />
    : <Minus className="h-4 w-4 text-muted-foreground" />;

  const totalAssignments = allAssignments.length;
  const completedAssignments = allAssignments.filter(a => a.status === 'completed').length;
  const completionRate = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col" side="right">
          <SheetHeader className="px-6 pt-6 pb-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-xl font-bold text-primary">{clientName[0].toUpperCase()}</span>
              </div>
              <div>
                <SheetTitle className="text-left">{clientName}</SheetTitle>
                <SheetDescription className="text-left flex items-center gap-2 mt-0.5">
                  {moodIcon}
                  {client.lastCheckIn
                    ? `${t('insights.mood')} ${client.lastCheckIn.mood_int}/10 · ${formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })}`
                    : t('insights.noCheckInData')}
                </SheetDescription>
              </div>
            </div>
            {client.hasRiskFlag && (
              <Badge variant="destructive" className="w-fit gap-1 mt-2">
                <AlertTriangle className="h-3 w-3" />
                {t('clients.riskFlag')}
              </Badge>
            )}
            {/* Quick action bar */}
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border overflow-x-auto pb-1 -mx-1 px-1">
              <Button
                variant="outline"
                className="h-11 px-5 rounded-pill bg-card border border-card-border text-foreground font-sans font-semibold text-sm gap-2 hover:border-primary/40 hover:bg-card shrink-0"
                onClick={() => {
                  if (onChat) {
                    onChat({ therapistClientId: client.therapistClientId || client.id, name: clientName });
                  } else {
                    onOpenChange(false);
                    navigate(`/therapist?tab=clients&chat=${client.therapistClientId}`);
                  }
                }}
              >
                <MessageCircle className="h-4 w-4 stroke-[2.25]" />
                {t('clients.chat')}
              </Button>
              <Button
                variant="outline"
                className="h-11 px-5 rounded-pill bg-card border border-card-border text-foreground font-sans font-semibold text-sm gap-2 hover:border-primary/40 hover:bg-card shrink-0"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/therapist?tab=sessionPrep&client=${client.client_user_id}`);
                }}
              >
                <Brain className="h-4 w-4 stroke-[2.25]" />
                {t('clients.prep')}
              </Button>
              <Button
                variant="outline"
                className="h-11 px-5 rounded-pill bg-card border border-card-border text-foreground font-sans font-semibold text-sm gap-2 hover:border-primary/40 hover:bg-card shrink-0"
                onClick={() => setProposeOpen(true)}
              >
                <Calendar className="h-4 w-4 stroke-[2.25]" />
                {t('scheduling.scheduleBtn')}
              </Button>
              <Button
                variant="outline"
                className="h-11 px-5 rounded-pill bg-card border border-card-border text-foreground font-sans font-semibold text-sm gap-2 hover:border-primary/40 hover:bg-card shrink-0"
                onClick={() => setSuggestOpen(true)}
              >
                <TheralinkMark className="h-4 w-4 stroke-[2.25]" />
                Assign exercise
              </Button>
              <Button
                variant="outline"
                className="h-11 px-5 rounded-pill bg-card border border-card-border text-foreground font-sans font-semibold text-sm gap-2 hover:border-primary/40 hover:bg-card shrink-0"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/therapist?tab=workspace&client=${client.client_user_id}`);
                }}
              >
                <ClipboardEdit className="h-4 w-4 stroke-[2.25]" />
                {t('clientDetail.openWorkspace')}
              </Button>
              <Button
                variant="outline"
                className="h-11 px-5 rounded-pill bg-card border border-destructive/30 text-destructive font-sans font-semibold text-sm gap-2 hover:border-destructive/50 hover:bg-destructive/5 shrink-0"
                onClick={() => setFlagConcernOpen(true)}
              >
                <Flag className="h-4 w-4 stroke-[2.25]" />
                {t('clientDetail.flagConcern')}
              </Button>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-6 py-4">
            <div className="space-y-5">
              {client.therapistClientId && (
                <PerClientMessagingToggle therapistClientId={client.therapistClientId} />
              )}
              {/* Next session */}
              {nextSession && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-3 flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{t('workspace.sessions.upcoming')}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(nextSession.scheduled_for), 'MMM d, yyyy · h:mm a')}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Risk Alert Details */}
              {(client.hasRiskFlag || riskFlags.length > 0) && (
                <Card className="border-destructive/30 bg-destructive/5">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                      <AlertTriangle className="h-4 w-4" />
                      {t('insights.riskDetails')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {loading ? (
                      <div className="space-y-2">{[1, 2].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
                    ) : riskFlags.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{t('insights.noActiveRiskFlags')}</p>
                    ) : (
                      <div className="space-y-3">
                        {riskFlags.map(flag => {
                          // Find the triggering check in from our loaded check ins
                          const triggerCi = flag.checkin_id ? checkIns.find(ci => ci.id === flag.checkin_id) : null;
                          return (
                            <div key={flag.id} className="rounded-lg border border-destructive/20 bg-card p-3 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-destructive">{flag.reason}</p>
                                  <p className="text-[11px] text-muted-foreground mt-0.5">
                                    {formatDistanceToNow(new Date(flag.created_at), { addSuffix: true })}
                                  </p>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-6 text-[10px] px-2 shrink-0 gap-1 border-destructive/30"
                                  disabled={markingFlagId === flag.id}
                                  onClick={() => handleMarkReviewed(flag.id)}
                                >
                                  <ShieldCheck className="h-3 w-3" />
                                  {t('insights.markReviewed')}
                                </Button>
                              </div>
                              {triggerCi && (
                                <div className="flex gap-3 text-xs pt-1 border-t border-destructive/10">
                                  <span className={`font-medium ${triggerCi.mood_int <= 3 ? 'text-destructive' : 'text-foreground'}`}>
                                    {t('insights.mood')} {triggerCi.mood_int}/10
                                  </span>
                                  <span className={`font-medium ${triggerCi.stress_int >= 8 ? 'text-destructive' : 'text-foreground'}`}>
                                    {t('insights.stress')} {triggerCi.stress_int}/10
                                  </span>
                                  {triggerCi.feeling_tags && triggerCi.feeling_tags.length > 0 && (
                                    <span className="text-muted-foreground truncate">
                                      {triggerCi.feeling_tags.slice(0, 3).map((tag) => formatFeelingTagWithEmoji(t, tag)).join(', ')}
                                    </span>
                                  )}
                                </div>
                              )}
                              {triggerCi?.reflection_text && (
                                <p className="text-xs text-muted-foreground italic line-clamp-2">
                                  "{triggerCi.reflection_text}"
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <CopingPlanEditor clientUserId={client.client_user_id} />

              {/* Intake Form */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <ClipboardEdit className="h-4 w-4 text-primary" />
                    {t('clientDetail.intakeForm.heading')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <Skeleton className="h-16 w-full" />
                  ) : !intakeForm ? (
                    <p className="text-sm text-muted-foreground">{t('clientDetail.intakeForm.notSubmitted')}</p>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[11px] text-muted-foreground">
                        {t('clientDetail.intakeForm.submittedOn', { date: format(new Date(intakeForm.submitted_at), 'MMM d, yyyy') })}
                      </p>
                      {([
                        ['age', intakeForm.client_age != null ? String(intakeForm.client_age) : null],
                        ['presentingConcerns', intakeForm.presenting_concerns],
                        ['relevantHistory', intakeForm.relevant_history],
                        ['medications', intakeForm.current_medications],
                        ['safety', intakeForm.safety_considerations],
                        ['goals', intakeForm.goals_for_therapy],
                      ] as const).map(([key, value]) =>
                          <div key={key}>
                            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                              {t(`clientDetail.intakeForm.fields.${key}`, key === 'age' ? 'Age' : undefined)}
                            </p>
                            {value ? <p className="text-sm text-foreground whitespace-pre-wrap">{value}</p>
                              : <p className="text-sm italic text-muted-foreground">{t('clientDetail.intakeForm.notAnswered', 'Not answered')}</p>}
                          </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Last 7 Check-ins */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    {t('insights.recentCheckIns')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-8 w-full" />)}</div>
                  ) : checkIns.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('insights.noCheckInData')}</p>
                  ) : (
                    <div className="space-y-2">
                      {checkIns.map(ci => (
                        <div key={ci.id} className="flex items-center gap-3 py-1.5 border-b border-border last:border-0">
                          <span className="text-xs text-muted-foreground w-16 shrink-0">
                            {format(new Date(ci.created_at), 'MMM d')}
                          </span>
                          <div className="flex gap-3 text-xs flex-1">
                            <span className={`font-medium ${ci.mood_int >= 7 ? 'text-[hsl(var(--success,142_70%_45%))]' : ci.mood_int <= 3 ? 'text-destructive' : 'text-foreground'}`}>
                              {t('insights.mood')} {ci.mood_int}/10
                            </span>
                            <span className={`font-medium ${ci.stress_int >= 8 ? 'text-destructive' : ci.stress_int >= 5 ? 'text-[hsl(38_92%_50%)]' : 'text-[hsl(var(--success,142_70%_45%))]'}`}>
                              {t('insights.stress')} {ci.stress_int}/10
                            </span>
                          </div>
                          {ci.feeling_tags && ci.feeling_tags.length > 0 && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                              {formatFeelingTagWithEmoji(t, ci.feeling_tags[0])}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Active Assignments + Completion Rate */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    {t('assignments.filterActive')} ({loading ? '…' : assignments.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
                  ) : (
                    <>
                      {totalAssignments > 0 && (
                        <div className="mb-3 space-y-1">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>{t('insights.completionRate')}</span>
                            <span className="font-medium text-foreground">{completedAssignments}/{totalAssignments} ({completionRate}%)</span>
                          </div>
                          <Progress value={completionRate} className="h-1.5" />
                        </div>
                      )}
                      {assignments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('assignments.noAssignments')}</p>
                      ) : (
                        <div className="space-y-2">
                          {assignments.map(a => (
                            <div key={a.id} className="flex items-start justify-between gap-2 py-1.5 border-b border-border last:border-0">
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{a.title}</p>
                                {a.due_date && (
                                  <p className="text-xs text-muted-foreground">
                                    {t('assignments.dueDate')}: {format(new Date(a.due_date), 'MMM d')}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-[10px] shrink-0">
                                {a.status === 'pending' ? t('assignments.pending') : a.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Recent Session Notes */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    {t('sessionNotes.history')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-14 w-full" />)}</div>
                  ) : notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('workspace.observations.placeholder')}</p>
                  ) : (
                    <div className="space-y-3">
                      {notes.map(note => (
                        <div key={note.id} className="border-b border-border last:border-0 pb-3 last:pb-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium">
                              {format(new Date(note.session_date), 'MMM d, yyyy')}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {note.session_type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {note.note_content}
                          </p>
                          {note.key_themes.length > 0 && (
                            <div className="flex gap-1 mt-1.5 flex-wrap">
                              {note.key_themes.slice(0, 3).map(theme => (
                                <Badge key={theme} variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {theme}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Session Charges */}
              {user && <SessionChargesCard therapistId={user.id} clientId={client.client_user_id} />}
              {user && <BillingDetailsCard therapistId={user.id} />}

              {/* Pattern Detection */}
              <ClientPatternDetection checkIns={checkIns} clientName={clientName} />

              {/* Assessment History */}
              {assessmentScores.length > 0 && (
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-primary" />
                      {t('clientDetail.assessmentHistory')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="space-y-2">
                      {(() => {
                        // Show latest score per assessment type
                        const seen = new Set<string>();
                        const latest: AssessmentScore[] = [];
                        for (const s of assessmentScores) {
                          if (!seen.has(s.assessment_type)) {
                            seen.add(s.assessment_type);
                            latest.push(s);
                          }
                        }
                        return latest.map(score => (
                          <div key={score.assessment_type} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                            <div>
                              <span className="text-sm font-medium uppercase">{score.assessment_type.replace(/_/g, '-')}</span>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(score.created_at), 'MMM d, yyyy')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-foreground">{score.total_score}</span>
                              <Badge
                                variant={score.severity === 'severe' || score.severity === 'extremely_severe' ? 'destructive' : 'secondary'}
                                className="text-[10px]"
                              >
                                {score.severity.replace(/_/g, ' ')}
                              </Badge>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Longitudinal trend charts — only for assessment types the client has retaken */}
              {trendTypes.length > 0 && (
                <div className="space-y-3">
                  {trendTypes.map((type) => (
                    <AssessmentTrendChart key={type} assessments={chartAssessments} type={type} />
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <ProposeSessionDialog
        open={proposeOpen}
        onOpenChange={setProposeOpen}
        therapistClientId={client.therapistClientId}
        clientName={clientName}
      />
      <SuggestResourceDialog
        open={suggestOpen}
        onOpenChange={setSuggestOpen}
        clientId={client.client_user_id}
        clientName={clientName}
      />
      <FlagConcernDialog
        open={flagConcernOpen}
        onOpenChange={setFlagConcernOpen}
        clientUserId={client.client_user_id}
        clientName={clientName}
        onFlagged={refetchRiskFlags}
      />
    </>
  );
}
