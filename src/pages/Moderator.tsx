import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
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
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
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

  useEffect(() => {
    if (user && (userRole === 'moderator' || userRole === 'admin')) {
      fetchData();
    }
  }, [user, userRole]);

  const reportError = (what: string, error: unknown) => {
    if (!error) return;
    console.error(`[moderator] ${what}`, error);
    toast({
      title: `Could not load ${what}`,
      description: (error as { message?: string })?.message ?? 'Please try again.',
      variant: 'destructive',
    });
  };

  const fetchData = async () => {
    const { data: flagData, error: flagError } = await supabase
      .from('risk_flags')
      .select('*')
      .eq('resolved', false)
      .order('created_at', { ascending: false })
      .limit(20);

    reportError('risk flags', flagError);
    if (flagData) setRiskFlags(flagData);

    const { data: logData, error: logError } = await supabase
      .from('moderation_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    reportError('moderation logs', logError);
    if (logData) setLogs(logData);

    const { data: circleData, error: circleError } = await supabase
      .from('circles_public')
      .select('id, title, topic, circle_label');

    reportError('circles', circleError);


    if (circleData) {
      const { data: memberData } = await supabase
        .from('circle_members')
        .select('circle_id, status')
        .in('status', ['active', 'observer']);

      const counts: Record<string, number> = {};
      memberData?.forEach((m) => {
        if (m.status === 'active') {
          counts[m.circle_id] = (counts[m.circle_id] || 0) + 1;
        }
      });

      const { data: myObservations } = await supabase
        .from('circle_members')
        .select('circle_id')
        .eq('user_id', user!.id)
        .eq('status', 'observer');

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

    const { data: strikeData } = await supabase.rpc('get_users_with_strikes');
    if (strikeData) setUsersWithStrikes(strikeData);
  };

  const handleResolveFlag = async (flagId: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.from('risk_flags').update({ resolved: true }).eq('id', flagId);
      if (error) throw error;

      if (resolveNotes.trim()) {
        await supabase.from('moderation_logs').insert({
          moderator_user_id: user?.id,
          incident_type: 'other',
          notes: `Risk flag resolved: ${resolveNotes}`,
        });
      }

      setRiskFlags(prev => prev.filter(f => f.id !== flagId));
      setResolvingFlagId(null);
      setResolveNotes('');
      toast({ title: 'Flag resolved', description: 'The risk flag has been marked as resolved.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to resolve flag.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStrike = async (userId: string) => {
    setLoading(true);
    try {
      const userProfile = usersWithStrikes.find(u => u.id === userId);
      const currentStrikes = userProfile?.strikes_count || 0;

      const { error } = await supabase.from('profiles').update({ strikes_count: currentStrikes + 1 }).eq('id', userId);
      if (error) throw error;

      await supabase.from('moderation_logs').insert({
        moderator_user_id: user?.id,
        user_id: userId,
        incident_type: 'other',
        notes: `Strike added. Total strikes: ${currentStrikes + 1}`,
      });

      setAddingStrikeUserId(null);
      await fetchData();
      toast({ title: 'Strike added', description: `User now has ${currentStrikes + 1} strike(s).` });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to add strike.', variant: 'destructive' });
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
          toast({ title: 'Already observing', description: 'You are already an observer in this circle.' });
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
      toast({ title: 'Joined as observer', description: "You can now access this circle's meeting link." });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to join as observer.', variant: 'destructive' });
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
      toast({ title: 'Left circle', description: 'You are no longer observing this circle.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to leave circle.', variant: 'destructive' });
    } finally {
      setLeavingCircleId(null);
    }
  };

  const getMeetingLink = async (circleId: string) => {
    const { data } = await supabase.rpc('get_circle_meeting_link', { _circle_id: circleId });
    if (data) {
      window.open(data, '_blank');
    } else {
      toast({ title: 'No meeting link', description: 'Meeting link is not available for this circle.', variant: 'destructive' });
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

      <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">Moderator Console</h1>
            <p className="text-muted-foreground">Manage circles, review flags, and keep the community safe.</p>
          </div>

          <ModeratorStatsGrid stats={stats} />

          <Tabs defaultValue="flags" className="space-y-4">
            <div className="overflow-x-auto -mx-4 px-4 pb-2">
              <TabsList className="inline-flex w-max min-w-full sm:w-auto sm:grid sm:grid-cols-4 gap-0.5">
                <TabsTrigger value="flags" className="text-xs sm:text-sm px-2 sm:px-3">
                  <span className="hidden sm:inline">Risk Flags</span>
                  <span className="sm:hidden">Flags</span>
                </TabsTrigger>
                <TabsTrigger value="circles" className="text-xs sm:text-sm px-2 sm:px-3">Circles</TabsTrigger>
                <TabsTrigger value="strikes" className="text-xs sm:text-sm px-2 sm:px-3">Strikes</TabsTrigger>
                <TabsTrigger value="logs" className="text-xs sm:text-sm px-2 sm:px-3">Logs</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="flags" className="space-y-4">
              <ModeratorFlagsTab
                riskFlags={riskFlags}
                resolvingFlagId={resolvingFlagId}
                resolveNotes={resolveNotes}
                loading={loading}
                onResolveFlag={handleResolveFlag}
                onSetResolvingId={setResolvingFlagId}
                onSetResolveNotes={setResolveNotes}
              />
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
