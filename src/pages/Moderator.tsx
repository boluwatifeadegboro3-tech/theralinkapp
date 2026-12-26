import { SplashScreen } from '@/components/SplashScreen';
import { openExternal } from '@/lib/safeUrl';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadFailed } from '@/components/common/LoadFailed';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import {
  ModeratorHeader,
  ModeratorStatsGrid,
  ModeratorFlagsTab,
  ModeratorCirclesTab,
  StrikesTab,
  ModerationLogsTab,
} from '@/components/moderator';
import type {
  RiskFlag,
  ModerationLog,
  CircleWithMembers,
  ProfileWithStrikes,
  ModeratorStats,
} from '@/components/moderator';

export default function Moderator() {
  const { t } = useTranslation('moderator');
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [flagsFailed, setFlagsFailed] = useState(false);
  const [logs, setLogs] = useState<ModerationLog[]>([]);
  const [circles, setCircles] = useState<CircleWithMembers[]>([]);
  const [usersWithStrikes, setUsersWithStrikes] = useState<ProfileWithStrikes[]>([]);
  const [resolvingFlagId, setResolvingFlagId] = useState<string | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');
  const [addingStrikeUserId, setAddingStrikeUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [joiningCircleId, setJoiningCircleId] = useState<string | null>(null);
  const [leavingCircleId, setLeavingCircleId] = useState<string | null>(null);

  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const stats: ModeratorStats = {
    activeFlags: riskFlags.length,
    activeCircles: circles.length,
    recentLogs: logs.length,
    usersWithStrikes: usersWithStrikes.length,
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && userRole !== 'moderator' && userRole !== 'admin') {
      navigate('/dashboard');
      return;
    }
  }, [user, userRole, authLoading, navigate]);

  const reportError = (what: string, error: unknown) => {
    if (!error) return;
    console.error(`[moderator] ${what}`, error);
    toast({
      title: t('moderatorPage.couldNotLoad', { what }),
      description: (error as { message?: string })?.message ?? t('moderatorPage.tryAgain'),
      variant: 'destructive',
    });
  };

  const fetchData = async () => {
    // Four independent queries — run them together instead of one after
    // another.
    const [
      { data: flagData, error: flagError },
      { data: logData, error: logError },
      { data: circleData, error: circleError },
      { data: strikeData },
    ] = await Promise.all([
      // Only people in circles this moderator runs, without the matched words
      // and without therapists' private concerns; the function enforces it.
      (supabase.rpc as any)('get_moderator_risk_flags') as Promise<{ data: RiskFlag[] | null; error: unknown }>,
      supabase
        .from('moderation_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase.from('circles_public').select('id, title, topic, circle_label'),
      supabase.rpc('get_users_with_strikes'),
    ]);

    reportError(t('moderatorPage.riskFlagsLoadLabel'), flagError);
    setFlagsFailed(!!flagError);
    if (flagData) setRiskFlags(flagData);

    reportError(t('moderatorPage.moderationLogsLoadLabel'), logError);
    if (logData) setLogs(logData);

    reportError(t('moderatorPage.circlesLoadLabel'), circleError);

    if (circleData) {
      const [{ data: memberData }, { data: myObservations }] = await Promise.all([
        supabase
          .from('circle_members')
          .select('circle_id, status')
          .in('status', ['active', 'observer']),
        supabase
          .from('circle_members')
          .select('circle_id')
          .eq('user_id', user!.id)
          .eq('status', 'observer'),
      ]);

      const counts: Record<string, number> = {};
      memberData?.forEach((m) => {
        if (m.status === 'active') {
          counts[m.circle_id] = (counts[m.circle_id] || 0) + 1;
        }
      });

      const observerMap: Record<string, boolean> = {};
      myObservations?.forEach((o) => {
        observerMap[o.circle_id] = true;
      });

      setCircles(
        circleData.map((c) => ({
          ...c,
          member_count: counts[c.id!] || 0,
          is_observing: observerMap[c.id!] || false,
        }))
      );
    }

    if (strikeData) setUsersWithStrikes(strikeData);
  };

  useEffect(() => {
    if (user && (userRole === 'moderator' || userRole === 'admin')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchData();
    }
  }, [user, userRole]);

  const handleResolveFlag = async (flagId: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.rpc('moderator_resolve_risk_flag', {
        p_flag_id: flagId,
        p_notes: resolveNotes.trim() || null,
      });
      if (error) throw error;

      setRiskFlags(prev => prev.filter(f => f.id !== flagId));
      setResolvingFlagId(null);
      setResolveNotes('');
      toast({ title: t('moderatorPage.flagResolved'), description: t('moderatorPage.flagResolvedDescription') });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToResolveFlag'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStrike = async (userId: string) => {
    setLoading(true);
    try {
      const { data: newCount, error } = await supabase.rpc('moderator_add_strike', {
        p_user_id: userId,
      });
      if (error) throw error;

      setAddingStrikeUserId(null);
      await fetchData();
      toast({ title: t('moderatorPage.strikeAdded'), description: t('moderatorPage.strikeCount', { count: newCount }) });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToAddStrike'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinAsObserver = async (circleId: string) => {
    setJoiningCircleId(circleId);
    try {
      const { data: existing } = await supabase
        .from('circle_members')
        .select('id, status')
        .eq('circle_id', circleId)
        .eq('user_id', user!.id)
        .maybeSingle();

      if (existing) {
        if (existing.status === 'observer') {
          toast({ title: t('moderatorPage.alreadyObserving'), description: t('moderatorPage.alreadyObservingDescription') });
          setJoiningCircleId(null);
          return;
        }
        const { error } = await supabase.from('circle_members').update({ status: 'observer' as any }).eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('circle_members').insert({
          circle_id: circleId,
          user_id: user!.id,
          status: 'observer' as any,
        });
        if (error) throw error;
      }

      await fetchData();
      toast({ title: t('moderatorPage.joinedAsObserver'), description: t('moderatorPage.joinedAsObserverDescription') });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToJoinObserver'), variant: 'destructive' });
    } finally {
      setJoiningCircleId(null);
    }
  };

  const handleLeaveAsObserver = async (circleId: string) => {
    setLeavingCircleId(circleId);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user!.id)
        .eq('status', 'observer');

      if (error) throw error;
      await fetchData();
      toast({ title: t('moderatorPage.leftCircle'), description: t('moderatorPage.leftCircleDescription') });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToLeaveCircle'), variant: 'destructive' });
    } finally {
      setLeavingCircleId(null);
    }
  };

  const getMeetingLink = async (circleId: string) => {
    const { data } = await supabase.rpc('get_circle_meeting_link', { _circle_id: circleId });
    if (!openExternal(data as string | null)) {
      toast({ title: t('moderatorPage.noMeetingLink'), description: t('moderatorPage.noMeetingLinkDescription'), variant: 'destructive' });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ModeratorHeader />

      <main className="flex-1 w-full px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto xl:max-w-6xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">{t('moderatorPage.heading')}</h1>
            <p className="text-muted-foreground">{t('moderatorPage.description')}</p>
          </div>

          <ModeratorStatsGrid stats={stats} />

          <Tabs defaultValue="flags" className="space-y-4">
            <div className="overflow-x-auto -mx-4 px-4 pb-2">
              <TabsList className="inline-flex w-max min-w-full sm:w-auto sm:grid sm:grid-cols-4 gap-0.5">
                <TabsTrigger value="flags" className="text-xs sm:text-sm px-2 sm:px-3">
                  <span className="hidden sm:inline">{t('moderatorPage.flagsFull')}</span>
                  <span className="sm:hidden">{t('moderatorPage.flagsShort')}</span>
                </TabsTrigger>
                <TabsTrigger value="circles" className="text-xs sm:text-sm px-2 sm:px-3">{t('moderatorPage.circles')}</TabsTrigger>
                <TabsTrigger value="strikes" className="text-xs sm:text-sm px-2 sm:px-3">{t('moderatorPage.strikes')}</TabsTrigger>
                <TabsTrigger value="logs" className="text-xs sm:text-sm px-2 sm:px-3">{t('moderatorPage.logs')}</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="flags" className="space-y-4">
              {flagsFailed ? <LoadFailed onRetry={() => void fetchData()} /> : <ModeratorFlagsTab
                riskFlags={riskFlags}
                resolvingFlagId={resolvingFlagId}
                resolveNotes={resolveNotes}
                loading={loading}
                onResolveFlag={handleResolveFlag}
                onSetResolvingId={setResolvingFlagId}
                onSetResolveNotes={setResolveNotes}
              />}
            </TabsContent>

            <TabsContent value="circles" className="space-y-4">
              <ModeratorCirclesTab
                circles={circles}
                joiningCircleId={joiningCircleId}
                leavingCircleId={leavingCircleId}
                onJoinAsObserver={handleJoinAsObserver}
                onLeaveAsObserver={handleLeaveAsObserver}
                onGetMeetingLink={getMeetingLink}
              />
            </TabsContent>

            <TabsContent value="strikes" className="space-y-4">
              <StrikesTab
                usersWithStrikes={usersWithStrikes}
                addingStrikeUserId={addingStrikeUserId}
                loading={loading}
                onAddStrike={handleAddStrike}
                onSetAddingStrikeId={setAddingStrikeUserId}
              />
            </TabsContent>

            <TabsContent value="logs" className="space-y-4">
              <ModerationLogsTab logs={logs} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
