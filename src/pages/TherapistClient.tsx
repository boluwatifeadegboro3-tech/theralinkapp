import { SessionClientBrief } from '@/components/session/SessionClientBrief';
import { SessionAgenda } from '@/components/session/SessionAgenda';
import { BrandLoader } from '@/components/BrandLoader';
import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Calendar, CheckCircle2, AlertTriangle, BookOpen, Target, Brain, FileText, Clock, BarChart3, StickyNote, MessageCircle, Video, Heart, ClipboardEdit } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { TherapistBottomNav } from '@/components/therapist/TherapistBottomNav';
import { SessionNotesEditor, SessionNotesHistory, ClientEngagementScore, FeelingTagCloud, ClientTimeline } from '@/components/therapist';
import { ClientOverviewInsights } from '@/components/therapist/ClientOverviewInsights';
import { AssessmentHistory, AssessmentTrendChart } from '@/components/assessments';
import { useClinicalAssessments } from '@/hooks/useClinicalAssessments';
import { subDays, differenceInDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ChatWindow, ScheduleVideoModal, VideoSessionCard } from '@/components/communication';
import { VideoSession, useVideoSessions } from '@/hooks/useVideoSessions';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';
import { entriesWithNumericMood } from '@/lib/checkin/moodStats';
import { humanizeValue } from '@/lib/humanLabels';
import { normaliseLifeExperiences, getItemLabel } from '@/lib/lifeExperiences';

interface ClientProfile {
  id?: string;
  nickname: string | null;
  energy_level?: string | null;
  intensity_level?: string | null;
  timezone?: string | null;
  support_goals?: string[] | null;
  coping_patterns?: string[] | null;
  country?: string | null;
  is_external?: boolean;
  life_experiences?: unknown;
  custom_focus_areas?: string[] | null;
  focus_areas_updated_at?: string | null;
}

interface CheckIn {
  id: string;
  // Nullable in the DB — a shared Moment reflection (check_ins.entry_type
  // === 'moment') routinely has no mood recorded, unlike an ordinary
  // check-in (THERALINK_MASTER_ROADMAP.md Phase 4: "unified data structure
  // doesn't break therapist workflows").
  mood_int: number | null;
  stress_int: number | null;
  created_at: string;
  reflection_text: string | null;
  feeling_tags: string[] | null;
}

interface ActionCompletionRow {
  id: string;
  action_title: string;
  focus_area: string | null;
  completed_at: string;
  found_helpful: boolean | null;
}

interface Assignment {
  id: string;
  assignment_type: string;
  title: string;
  instructions: string | null;
  due_date: string | null;
  status: string;
  created_at: string;
  completed_at: string | null;
  client_notes: string | null;
}

interface TrackProgress {
  track_id: string;
  is_active: boolean;
  track?: {
    name: string;
  };
}

interface ModuleCompletion {
  module_id: string;
  completed_at: string;
  module?: {
    title: string;
    track_id: string;
  };
}

// Communication section component
function CommunicationSection({ 
  therapistClientId, 
  clientName, 
  onScheduleVideo 
}: { 
  therapistClientId: string | null;
  clientName: string;
  onScheduleVideo: () => void;
}) {
  const { t } = useTranslation('therapist');
  const { sessions, upcomingSessions, cancelSession, loading } = useVideoSessions({
    therapistClientId: therapistClientId || undefined,
  });

  const navigateToRoom = useNavigate();
  // Therapists join through the session room so client details sit beside the call.
  const handleJoinVideo = (session: VideoSession) => {
    navigateToRoom(`/session/${session.id}`);
  };

  if (!therapistClientId) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">{t('clientDetail.loadingCommunication')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Chat Section */}
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            {t('clientDetail.chatWith', { name: clientName })}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[400px] border-t">
            <ChatWindow
              therapistClientId={therapistClientId}
              otherPartyName={clientName}
              viewerRole="therapist"
            />
          </div>
        </CardContent>
      </Card>

      {/* Video Sessions Section */}
      <Card className="md:col-span-1">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              {t('clientDetail.videoSessions')}
            </CardTitle>
            <Button size="sm" onClick={onScheduleVideo}>
              {t('clientDetail.scheduleSession')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-sm">{t('clientDetail.loadingSessions')}</p>
          ) : upcomingSessions.length === 0 ? (
            <div className="text-center py-8">
              <Video className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">{t('clientDetail.noUpcomingSessions')}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={onScheduleVideo}>
                {t('clientDetail.scheduleFirstSession')}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((session) => (
                <VideoSessionCard
                  key={session.id}
                  session={session}
                  onJoin={handleJoinVideo}
                  onCancel={cancelSession}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Client assessments section for therapist view
function ClientAssessmentsSection({ clientId }: { clientId: string }) {
  const { t } = useTranslation('therapist');
  const { assessments, loading, stats } = useClinicalAssessments(clientId);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <BrandLoader className="h-5 w-5 animate-spin text-muted-foreground mx-auto" />
        </CardContent>
      </Card>
    );
  }

  if (assessments.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-display font-light text-lg mb-2">{t('clientDetail.noAssessmentsYet')}</h3>
          <p className="text-muted-foreground">
            {t('clientDetail.noAssessmentsBody')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {stats.phq9.latest && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-500" />
                {t('clientDetail.phq9')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display font-light text-2xl tabular-nums">{stats.phq9.latest.total_score}/27</p>
                  <Badge className={
                    stats.phq9.latest.severity === 'minimal' ? 'bg-green-100 text-green-800' :
                    stats.phq9.latest.severity === 'mild' ? 'bg-yellow-100 text-yellow-800' :
                    stats.phq9.latest.severity === 'moderate' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {humanizeValue(stats.phq9.latest.severity)}
                  </Badge>
                </div>
                {stats.phq9.trend && (
                  <div className={`text-sm ${
                    stats.phq9.trend.trend === 'improving' ? 'text-green-600' :
                    stats.phq9.trend.trend === 'worsening' ? 'text-red-600' :
                    'text-muted-foreground'
                  }`}>
                    {stats.phq9.trend.trend === 'improving' ? t('clientDetail.trend.improving') :
                     stats.phq9.trend.trend === 'worsening' ? t('clientDetail.trend.worsening') :
                     t('clientDetail.trend.stable')}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {stats.gad7.latest && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Brain className="h-4 w-4 text-blue-500" />
                {t('clientDetail.gad7')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display font-light text-2xl tabular-nums">{stats.gad7.latest.total_score}/21</p>
                  <Badge className={
                    stats.gad7.latest.severity === 'minimal' ? 'bg-green-100 text-green-800' :
                    stats.gad7.latest.severity === 'mild' ? 'bg-yellow-100 text-yellow-800' :
                    stats.gad7.latest.severity === 'moderate' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {humanizeValue(stats.gad7.latest.severity)}
                  </Badge>
                </div>
                {stats.gad7.trend && (
                  <div className={`text-sm ${
                    stats.gad7.trend.trend === 'improving' ? 'text-green-600' :
                    stats.gad7.trend.trend === 'worsening' ? 'text-red-600' :
                    'text-muted-foreground'
                  }`}>
                    {stats.gad7.trend.trend === 'improving' ? t('clientDetail.trend.improving') :
                     stats.gad7.trend.trend === 'worsening' ? t('clientDetail.trend.worsening') :
                     t('clientDetail.trend.stable')}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Trend Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <AssessmentTrendChart assessments={assessments} type="phq9" />
        <AssessmentTrendChart assessments={assessments} type="gad7" />
      </div>

      {/* Full History */}
      <AssessmentHistory assessments={assessments} />
    </div>
  );
}

export default function TherapistClient() {
  const { t } = useTranslation('therapist');
  const { clientId } = useParams<{ clientId: string }>();
  // Opened from "Read the brief" on the console: land on the pre-session view.
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [client, setClient] = useState<ClientProfile | null>(null);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [actionCompletions, setActionCompletions] = useState<ActionCompletionRow[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [theraInsights, setTheraInsights] = useState<Array<{ id: string; title: string; description: string | null; created_at: string }>>([]);
  const [trackProgress, setTrackProgress] = useState<TrackProgress[]>([]);
  const [completions, setCompletions] = useState<ModuleCompletion[]>([]);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sessionPrep, setSessionPrep] = useState<string | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [notesRefreshTrigger, setNotesRefreshTrigger] = useState(0);
  const [therapistClientId, setTherapistClientId] = useState<string | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/auth');
        return;
      }
      if (userRole !== 'therapist' && userRole !== 'admin') {
        navigate('/dashboard');
        return;
      }
    }
  }, [user, userRole, authLoading, navigate]);

  const fetchClientData = async () => {
    if (!clientId) return;
    
    setLoading(true);

    // Verify therapist-client relationship. check both client_user_id and external_client_id
    let relationship = null;
    let isExternal = false;

    const { data: internalRel } = await supabase
      .from('therapist_clients')
      .select('*')
      .eq('therapist_user_id', user!.id)
      .eq('client_user_id', clientId)
      .eq('status', 'active')
      .single();

    if (internalRel) {
      relationship = internalRel;
    } else {
      // Try external client
      const { data: externalRel } = await supabase
        .from('therapist_clients')
        .select('*')
        .eq('therapist_user_id', user!.id)
        .eq('external_client_id', clientId)
        .eq('status', 'active')
        .single();
      if (externalRel) {
        relationship = externalRel;
        isExternal = true;
      }
    }

    if (!relationship) {
      toast({
        title: t('clientDetail.accessDeniedTitle'),
        description: t('clientDetail.accessDeniedDesc'),
        variant: "destructive",
      });
      navigate('/therapist');
      return;
    }

    // Store therapist_client_id for chat/video
    setTherapistClientId(relationship.id);

    // Fetch client profile using secure RPC function
    const { data: profileData, error: profileError } = await supabase
      .rpc('get_client_profile_for_therapist', {
        p_therapist_id: user!.id,
        p_client_id: clientId
      });

    if (profileData && profileData.length > 0) {
      setClient({ ...profileData[0], is_external: isExternal });
    } else if (profileError) {
      console.error('Error fetching client profile:', profileError);
    }

    // External clients don't have platform data. skip clinical fetches
    if (isExternal) {
      setLoading(false);
      return;
    }

    // Fetch check ins (last 30 days). PRIVACY: only entries the client
    // explicitly shared with their therapist. Private entries are never fetched.
    const thirtyDaysAgo = subDays(new Date(), 30);
    const { data: checkInData } = await supabase
      .from('check_ins')
      .select('*')
      .eq('user_id', clientId)
      .eq('is_shared_with_therapist', true)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    if (checkInData) {
      setCheckIns(checkInData);
    }

    // Recent completed actions and what tended to help — RLS already scopes
    // this to active therapist-client connections (no separate share flag,
    // same as the other newer between-session tables like pulse_responses).
    const { data: actionData } = await supabase
      .from('action_completions' as any)
      .select('id, action_title, focus_area, completed_at, found_helpful')
      .eq('user_id', clientId)
      .order('completed_at', { ascending: false })
      .limit(10);
    setActionCompletions(((actionData as any) ?? []) as ActionCompletionRow[]);

    // Fetch recent Thera insights for this client
    const { data: insightsData } = await supabase
      .from('ai_insights')
      .select('id, insight_data, created_at')
      .eq('user_id', clientId)
      .eq('dismissed', false)
      .order('created_at', { ascending: false })
      .limit(5);
    if (insightsData) {
      setTheraInsights(
        insightsData.map((row: any) => ({
          id: row.id,
          title: row.insight_data?.title ?? t('clientDetail.insightFallback'),
          description: row.insight_data?.description ?? null,
          created_at: row.created_at,
        })),
      );
    }

    // Fetch assignments
    const { data: assignmentsData } = await supabase
      .from('therapist_assignments')
      .select('*')
      .eq('therapist_id', user!.id)
      .eq('client_id', clientId)
      .order('created_at', { ascending: false });

    if (assignmentsData) {
      setAssignments(assignmentsData);
    }

    // Fetch track progress (batched)
    const { data: progressData } = await supabase
      .from('user_track_progress')
      .select('track_id, is_active')
      .eq('user_id', clientId);

    if (progressData && progressData.length > 0) {
      const trackIds = progressData.map((p) => p.track_id);
      const { data: tracksData } = await supabase
        .from('tracks')
        .select('id, name')
        .in('id', trackIds);
      const trackMap = new Map((tracksData || []).map((tk) => [tk.id, tk]));
      setTrackProgress(
        progressData.map((p) => ({ ...p, track: trackMap.get(p.track_id) || undefined }))
      );
    } else {
      setTrackProgress([]);
    }

    // Fetch module completions (batched)
    const { data: completionsData } = await supabase
      .from('module_completions')
      .select('module_id, completed_at')
      .eq('user_id', clientId)
      .order('completed_at', { ascending: false })
      .limit(20);

    if (completionsData && completionsData.length > 0) {
      const moduleIds = completionsData.map((c) => c.module_id);
      const { data: modulesData } = await supabase
        .from('modules')
        .select('id, title, track_id')
        .in('id', moduleIds);
      const moduleMap = new Map((modulesData || []).map((m) => [m.id, m]));
      setCompletions(
        completionsData.map((c) => ({ ...c, module: moduleMap.get(c.module_id) || undefined }))
      );
    } else {
      setCompletions([]);
    }

    // Check for risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('id')
      .eq('user_id', clientId)
      .eq('resolved', false)
      .limit(1);

    setHasRiskFlag(flagData && flagData.length > 0);
    setLoading(false);
  };

  useEffect(() => {
    const invalidId = !clientId || clientId === 'undefined' || clientId === 'null';
    if (user && !invalidId && (userRole === 'therapist' || userRole === 'admin')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchClientData (and its .catch handler) run after awaited Supabase calls resolve, not synchronously in this effect
      fetchClientData().catch((err) => {
        console.error('TherapistClient fetch failed', err);
        setLoadError(err?.message || t('clientDetail.loadFailedFallback'));
        setLoading(false);
      });
    } else if (invalidId) {
      setLoadError(t('clientDetail.missingIdError'));
      setLoading(false);
    }
  }, [user, clientId, userRole, t]);

  const handleGenerateSessionPrep = async () => {
    if (!clientId) return;
    
    setPrepLoading(true);
    setSessionPrep(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const freshToken = sessionData?.session?.access_token;
      const { data, error } = await supabase.functions.invoke('generate-session-prep', {
        body: { clientId },
        headers: freshToken ? { Authorization: `Bearer ${freshToken}` } : undefined,
      });

      if (error) throw error;
      if (data?.declined) {
        toast({
          title: t('clientDetail.sessionPrepUnavailableTitle'),
          description: data.message || t('clientDetail.sessionPrepUnavailableDesc'),
        });
        return;
      }
      setSessionPrep(data.summary);
    } catch (err) {
      console.error('Error generating session prep:', err);
      toast({
        title: t('clientDetail.errorTitle'),
        description: t('clientDetail.sessionPrepErrorDesc'),
        variant: "destructive",
      });
    } finally {
      setPrepLoading(false);
    }
  };

  // Calculate mood trend. A shared Moment reflection routinely has no
  // mood_int recorded, so it's excluded here rather than counted as a 0 —
  // averaging in a null would both throw (null has no arithmetic identity
  // issue in JS, it coerces to 0) and silently skew the trend toward "down"
  // every time one is mixed in with ordinary check-ins.
  const withMood = entriesWithNumericMood(checkIns);
  const moodTrend = (() => {
    if (withMood.length < 3) return 'stable';
    const recent = withMood.slice(-3);
    const older = withMood.slice(-6, -3);
    if (older.length === 0) return 'stable';

    const recentAvg = recent.reduce((a, b) => a + b.mood_int, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b.mood_int, 0) / older.length;

    if (recentAvg - olderAvg > 0.5) return 'up';
    if (olderAvg - recentAvg > 0.5) return 'down';
    return 'stable';
  })();

  // Chart data
  const chartData = checkIns.map(c => ({
    date: format(new Date(c.created_at), 'MMM d'),
    mood: c.mood_int,
    stress: c.stress_int,
  }));

  // All feeling tags from check ins
  const allFeelingTags = checkIns.flatMap(c => c.feeling_tags || []);

  // Engagement metrics
  const completedAssignments = assignments.filter(a => a.status === 'completed').length;
  const daysActive = checkIns.length > 0 
    ? Math.min(30, differenceInDays(new Date(), new Date(checkIns[0].created_at)) + 1)
    : 0;

  // Timeline events
  const timelineEvents = useMemo(() => {
    const events: Array<{
      id: string;
      type: 'joined' | 'track_started' | 'track_completed' | 'module_completed' | 'risk_flag' | 'milestone';
      title: string;
      date: Date;
      details?: string;
    }> = [];

    // Add module completions
    completions.forEach((c, i) => {
      events.push({
        id: `module-${c.module_id}-${i}`,
        type: 'module_completed',
        title: t('clientDetail.completedColonModule', { title: c.module?.title || t('clientDetail.moduleFallback') }),
        date: new Date(c.completed_at),
      });
    });

    // Add milestones for track progress
    trackProgress.forEach((p, i) => {
      if (p.is_active) {
        events.push({
          id: `track-${p.track_id}-${i}`,
          type: 'track_started',
          title: t('clientDetail.startedColonTrack', { name: p.track?.name || t('clientDetail.trackFallback') }),
          date: new Date(), // We don't have exact start date, use now
        });
      }
    });

    return events;
  }, [completions, trackProgress, t]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  if (loadError || !client) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <AlertTriangle className="h-10 w-10 text-muted-foreground mx-auto" />
            <h2 className="font-display font-light text-lg">{t('clientDetail.cantLoadClient')}</h2>
            <p className="text-sm text-muted-foreground">
              {loadError || t('clientDetail.cantLoadClientFallback')}
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/therapist')}>{t('clientDetail.backToConsole')}</Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setLoadError(null);
                  void fetchClientData();
                }}
              >
                {t('clientDetail.tryAgain')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }


  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <Link to="/therapist" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              {t('clientDetail.back')}
            </Link>
            <div className="h-6 w-px bg-border" />
            <div className="flex items-center gap-2">
              <TheralinkLogo size="sm" />
              <span className="font-display font-light text-lg text-foreground break-words">
                {client.nickname || t('clientDetail.clientFallback')}
              </span>
              {client.is_external && (
                <Badge variant="secondary" className="text-xs">{t('clientDetail.external')}</Badge>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {/* Workspace (notes, plan, prep, what you've sent) lives here,
                for this client, instead of as a separate menu item. */}
            <Button variant="outline" onClick={() => navigate(`/therapist?tab=workspace&client=${encodeURIComponent(clientId ?? '')}`)}>
              <ClipboardEdit className="h-4 w-4 mr-2" aria-hidden="true" />
              {t('clientDetail.notesAndPlan', 'Notes and plan')}
            </Button>
            <Button onClick={handleGenerateSessionPrep} disabled={prepLoading}>
              <Brain className="h-4 w-4 mr-2" />
              {prepLoading ? t('clientDetail.generating') : t('clientDetail.sessionPrep')}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-8">
        {/* Risk Flag Warning */}
        {hasRiskFlag && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-destructive">{t('clientDetail.activeRiskFlag')}</p>
              <p className="text-sm text-destructive/80">
                {t('clientDetail.activeRiskFlagBody')}
              </p>
            </div>
          </div>
        )}

        {/* Session Prep Result */}
        {sessionPrep && (
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                {t('clientDetail.sessionPrep')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {sessionPrep}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats. only for internal clients */}
        {!client.is_external && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <div className="rounded-[18px] bg-card border border-card-border p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  moodTrend === 'up' ? 'bg-success/10' :
                  moodTrend === 'down' ? 'bg-destructive/10' : 'bg-muted'
                }`}>
                  {moodTrend === 'up' && <TrendingUp className="h-5 w-5 text-success" />}
                  {moodTrend === 'down' && <TrendingDown className="h-5 w-5 text-destructive" />}
                  {moodTrend === 'stable' && <Minus className="h-5 w-5 text-muted-foreground" />}
                </div>
                <div>
                  <p className="font-display font-light text-2xl tabular-nums">
                    {withMood.length > 0 ? withMood[withMood.length - 1].mood_int.toFixed(0) : '-'}
                  </p>
                  <p className="text-xs text-muted-foreground">{t('clientDetail.stats.latestMood')}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[18px] bg-card border border-card-border p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-display font-light text-2xl tabular-nums">{checkIns.length}</p>
                  <p className="text-xs text-muted-foreground">{t('clientDetail.stats.checkInsLabel')}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[18px] bg-card border border-card-border p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-accent-foreground" />
                </div>
                <div>
                  <p className="font-display font-light text-2xl tabular-nums">{completions.length}</p>
                  <p className="text-xs text-muted-foreground">{t('clientDetail.stats.modulesDone')}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[18px] bg-card border border-card-border p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="font-display font-light text-2xl tabular-nums">
                    {assignments.filter(a => a.status !== 'completed').length}
                  </p>
                  <p className="text-xs text-muted-foreground">{t('clientDetail.stats.pendingTasks')}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* External client info banner */}
        {client.is_external && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                {t('clientDetail.externalBanner')}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue={client.is_external ? 'notes' : requestedTab === 'before-session' ? 'before-session' : 'overview'} className="space-y-6">
          <div className="overflow-x-auto pb-2"><TabsList className="w-max min-w-full justify-start">
            {!client.is_external && <TabsTrigger value="overview">{t('clientDetail.tabs.overview')}</TabsTrigger>}
            {!client.is_external && <TabsTrigger value="before-session">{t('clientDetail.tabs.beforeSession', 'Before next session')}</TabsTrigger>}
            {!client.is_external && (
              <TabsTrigger value="assessments" className="flex items-center gap-1">
                <Brain className="h-3.5 w-3.5" />
                {t('clientDetail.tabs.assessments')}
              </TabsTrigger>
            )}
            {!client.is_external && (
              <TabsTrigger value="communication" className="flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />
                {t('clientDetail.tabs.chat')}
              </TabsTrigger>
            )}
            {!client.is_external && <TabsTrigger value="checkins">{t('clientDetail.tabs.checkins')}</TabsTrigger>}
            <TabsTrigger value="assignments">{t('clientDetail.tabs.assignments')}</TabsTrigger>
            <TabsTrigger value="notes">{t('clientDetail.tabs.notes')}</TabsTrigger>
            {!client.is_external && <TabsTrigger value="progress">{t('clientDetail.tabs.progress')}</TabsTrigger>}
          </TabsList></div>

          {/* Overview Tab */}
          {!client.is_external && (
            // Everything to glance at before the session, in one place: safety
            // flags, what they want to bring up, homework, recent check-ins and
            // practice, intake, and a quick note for the record.
            <TabsContent value="before-session" className="space-y-6">
              {therapistClientId && <SessionAgenda key={therapistClientId} connectionId={therapistClientId} viewer="therapist" />}
              <SessionClientBrief clientUserId={clientId!} clientName={client?.nickname || t('clientDetail.clientFallback')} />
            </TabsContent>
          )}

          <TabsContent value="overview" className="space-y-6">
            {/* Signals-first: clinical read + Thera noticed at the top */}
            {clientId && <ClientOverviewInsights clientId={clientId} />}

            {theraInsights.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Brain className="h-4 w-4 text-primary" />
                    {t('clientDetail.theraNoticed')}
                  </CardTitle>
                  <CardDescription>{t('clientDetail.theraNoticedDesc')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {theraInsights.map((i) => (
                    <div key={i.id} className="rounded-md border border-border/60 p-3 bg-muted/20">
                      <p className="text-sm font-medium">{i.title}</p>
                      {i.description && (
                        <p className="text-sm text-muted-foreground mt-1">{i.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {format(new Date(i.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Mood/Stress Chart */}
            {chartData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    {t('clientDetail.thirtyDayTrend')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="date" className="text-xs" />
                        <YAxis domain={[0, 10]} className="text-xs" />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="mood" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--primary))' }}
                          name="Mood"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="stress" 
                          stroke="hsl(var(--destructive))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--destructive))' }}
                          name="Stress"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-primary" />
                      <span className="text-sm text-muted-foreground">{t('clientDetail.mood')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-destructive" />
                      <span className="text-sm text-muted-foreground">{t('clientDetail.stress')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Focus Areas — the client's live, currently-selected focus, not a
                one-time signup snapshot. */}
            {(() => {
              const grouped = normaliseLifeExperiences(client.life_experiences);
              const focusLabels = [
                ...grouped.flatMap((g) => g.items.map((id) => getItemLabel(t, g.group, id))),
                ...(client.custom_focus_areas ?? []),
              ];
              if (focusLabels.length === 0) return null;
              return (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {t('clientDetail.focusAreas')}
                    </CardTitle>
                    <CardDescription>
                      {t('clientDetail.focusAreasDesc')}
                      {client.focus_areas_updated_at
                        ? t('clientDetail.focusAreasUpdated', { date: format(new Date(client.focus_areas_updated_at), 'MMM d, yyyy') })
                        : ''}.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {focusLabels.map((label, i) => (
                        <Badge key={i} variant="secondary">{label}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })()}

            {/* Support Goals */}
            {client.support_goals && client.support_goals.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {t('clientDetail.clientGoals')}
                  </CardTitle>
                  <CardDescription>{t('clientDetail.clientGoalsDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {client.support_goals.map((goal, i) => (
                      <Badge key={i} variant="secondary">{humanizeValue(goal)}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recent actions & what's helped */}
            {actionCompletions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    {t('clientDetail.recentActions')}
                  </CardTitle>
                  <CardDescription>{t('clientDetail.recentActionsDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {actionCompletions.map((a) => (
                      <li key={a.id} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{a.action_title}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(a.completed_at), 'MMM d')}{a.focus_area ? ` · ${a.focus_area}` : ''}
                          </p>
                        </div>
                        {a.found_helpful === true && <Badge variant="secondary" className="shrink-0">{t('clientDetail.helped')}</Badge>}
                        {a.found_helpful === false && <Badge variant="outline" className="shrink-0">{t('clientDetail.didntHelp')}</Badge>}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Analytics Row */}
            <div className="grid md:grid-cols-2 gap-4">
              <ClientEngagementScore
                checkInCount={checkIns.length}
                targetCheckIns={7}
                completedAssignments={completedAssignments}
                totalAssignments={assignments.length}
                modulesCompleted={completions.length}
                daysActive={daysActive}
              />
              <FeelingTagCloud feelingTags={allFeelingTags} />
            </div>

            {/* Timeline */}
            {timelineEvents.length > 0 && (
              <ClientTimeline events={timelineEvents} />
            )}

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>{t('clientDetail.recentActivity')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {completions.slice(0, 5).map((completion) => (
                    <div key={completion.module_id} className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{completion.module?.title || t('clientDetail.moduleFallback')}</p>
                        <p className="text-xs text-muted-foreground">
                          {t('clientDetail.completedOn', { date: format(new Date(completion.completed_at), 'MMM d, yyyy') })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {completions.length === 0 && (
                    <p className="text-sm text-muted-foreground">{t('clientDetail.noRecentModuleCompletions')}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assessments Tab */}
          <TabsContent value="assessments" className="space-y-6">
            <ClientAssessmentsSection clientId={clientId!} />
          </TabsContent>

          {/* Communication Tab */}
          <TabsContent value="communication" className="space-y-6">
            <CommunicationSection
              therapistClientId={therapistClientId}
              clientName={client?.nickname || t('clientDetail.clientFallback')}
              onScheduleVideo={() => setVideoModalOpen(true)}
            />
          </TabsContent>

          {/* Check-ins Tab */}
          <TabsContent value="checkins" className="space-y-4">
            {checkIns.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-display font-light text-lg mb-2">{t('clientDetail.noCheckInsYet')}</h3>
                  <p className="text-muted-foreground">
                    {t('clientDetail.noCheckInsBody')}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {[...checkIns].reverse().map((checkIn) => (
                  <Card key={checkIn.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-medium">
                            {format(new Date(checkIn.created_at), 'EEEE, MMMM d, yyyy')}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(checkIn.created_at), 'h:mm a')}
                          </p>
                        </div>
                        <div className="flex gap-4 text-sm">
                          <div className="text-center">
                            <p className="font-display font-light text-2xl tabular-nums text-primary">{checkIn.mood_int ?? '—'}</p>
                            <p className="text-xs text-muted-foreground">{t('clientDetail.mood')}</p>
                          </div>
                          <div className="text-center">
                            <p className="font-display font-light text-2xl tabular-nums text-destructive">{checkIn.stress_int ?? '—'}</p>
                            <p className="text-xs text-muted-foreground">{t('clientDetail.stress')}</p>
                          </div>
                        </div>
                      </div>
                      {checkIn.feeling_tags && checkIn.feeling_tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {checkIn.feeling_tags.map((tag, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {formatFeelingTagWithEmoji(t, tag)}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {checkIn.reflection_text && (
                        <p className="text-sm text-muted-foreground italic">
                          "{checkIn.reflection_text}"
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-4">
            {assignments.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-display font-light text-lg mb-2">{t('clientDetail.noAssignments')}</h3>
                  <p className="text-muted-foreground">
                    {t('clientDetail.noAssignmentsBody')}
                  </p>
                  <Link to="/therapist" className="inline-block mt-4">
                    <Button>{t('clientDetail.createAssignment')}</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {assignments.map((assignment) => (
                  <Card key={assignment.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={
                              assignment.status === 'completed' ? 'default' :
                              assignment.status === 'started' ? 'secondary' : 'outline'
                            }>
                              {humanizeValue(assignment.status)}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                              {humanizeValue(assignment.assignment_type)}
                            </Badge>
                          </div>
                          <h4 className="font-medium">{assignment.title}</h4>
                          {assignment.instructions && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {assignment.instructions}
                            </p>
                          )}
                          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                            <span>{t('clientDetail.createdLabel', { date: format(new Date(assignment.created_at), 'MMM d') })}</span>
                            {assignment.due_date && (
                              <span>{t('clientDetail.dueLabel', { date: format(new Date(assignment.due_date), 'MMM d') })}</span>
                            )}
                            {assignment.completed_at && (
                              <span className="text-success">
                                {t('clientDetail.completedLabel', { date: format(new Date(assignment.completed_at), 'MMM d') })}
                              </span>
                            )}
                          </div>
                          {assignment.client_notes && (
                            <div className="mt-2 p-2 bg-muted/50 rounded text-sm">
                              <span className="font-medium">{t('clientDetail.clientNotesLabel')} </span>
                              {assignment.client_notes}
                            </div>
                          )}
                        </div>
                        {assignment.status === 'completed' && (
                          <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Session Notes Tab */}
          <TabsContent value="notes" className="space-y-6">
            <SessionNotesEditor 
              therapistId={user!.id} 
              clientId={clientId!}
              onSave={() => setNotesRefreshTrigger(prev => prev + 1)}
            />
            <SessionNotesHistory 
              therapistId={user!.id} 
              clientId={clientId!}
              refreshTrigger={notesRefreshTrigger}
            />
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t('clientDetail.trackProgress')}</CardTitle>
              </CardHeader>
              <CardContent>
                {trackProgress.length === 0 ? (
                  <p className="text-muted-foreground">{t('clientDetail.noTrackProgress')}</p>
                ) : (
                  <div className="space-y-3">
                    {trackProgress.map((progress) => (
                      <div key={progress.track_id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-primary" />
                          <span className="font-medium">{progress.track?.name || t('clientDetail.trackFallback')}</span>
                        </div>
                        <Badge variant={progress.is_active ? 'default' : 'secondary'}>
                          {progress.is_active ? t('clientDetail.active') : t('clientDetail.paused')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('clientDetail.moduleCompletions')}</CardTitle>
              </CardHeader>
              <CardContent>
                {completions.length === 0 ? (
                  <p className="text-muted-foreground">{t('clientDetail.noModulesCompleted')}</p>
                ) : (
                  <div className="space-y-2">
                    {completions.map((completion) => (
                      <div key={completion.module_id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-success" />
                          <span className="text-sm">{completion.module?.title || t('clientDetail.moduleFallback')}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(completion.completed_at), 'MMM d, yyyy')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Schedule Video Modal */}
      {therapistClientId && (
        <ScheduleVideoModal
          open={videoModalOpen}
          onOpenChange={setVideoModalOpen}
          therapistClientId={therapistClientId}
          clientName={client?.nickname || t('clientDetail.clientFallback')}
        />
      )}

      <TherapistBottomNav
        activeView="clients"
        onViewChange={(view) => navigate(`/therapist?tab=${view}`)}
      />
    </div>
  );
}
