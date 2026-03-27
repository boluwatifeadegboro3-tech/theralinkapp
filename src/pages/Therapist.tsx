import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { startOfWeek, endOfWeek } from 'date-fns';
import { computeEngagement } from '@/components/therapist/engagementUtils';
import { Users, Clipboard, BarChart3, Briefcase, Shield, BadgeCheck, CreditCard, FileText, MoreHorizontal } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { 
  TherapistHeader,
  TherapistStatsGrid,
  SubscriptionStatusBanner,
  InviteClientDialog,
  CreateAssignmentDialog,
  ClientsTab,
  AssignmentsTab,
  SessionPrepTab,
  TherapistSubscriptionCard,
  TherapistUpgradeModal,
  ModerationTab,
  CredentialSubmissionForm,
  VerificationStatus,
  TherapistInsightDashboard,
  TherapistWorkspace,
  TherapistOnboardingTour,
} from '@/components/therapist';
import { TherapistFeatureGate } from '@/components/therapist/TherapistFeatureGate';
import type { Client, Assignment, Track, Skill } from '@/components/therapist';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { ChatDrawer, ScheduleVideoModal } from '@/components/communication';




function GreetingBar({ activeClients, nickname }: { activeClients: Client[]; nickname?: string | null }) {
  const needsAttention = activeClients.filter(c => c.hasRiskFlag).length;
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const greeting = nickname ? `${timeGreeting}, ${nickname}` : timeGreeting;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const summary = needsAttention > 0
    ? `${needsAttention} client${needsAttention > 1 ? 's' : ''} need${needsAttention === 1 ? 's' : ''} attention`
    : activeClients.length > 0
      ? `All ${activeClients.length} clients are stable today`
      : 'No active clients yet';

  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary/8 via-primary/4 to-transparent border border-primary/10 px-5 py-5 mb-6">
      <p className="text-lg font-semibold text-foreground tracking-tight">{greeting}</p>
      <p className="text-xs text-muted-foreground mt-1">{today}</p>
      <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
        {needsAttention > 0 && (
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
        )}
        <span className={needsAttention > 0 ? 'text-destructive font-medium' : ''}>{summary}</span>
      </p>
    </div>
  );
}

export default function Therapist() {
  const { user, userRole, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { t } = useTranslation('therapist');
  
  const { 
    status: subscriptionStatus, 
    canAddClient, 
    usagePercentage, 
    isNearLimit,
    checkSubscription 
  } = useTherapistSubscription();
  
  const [clients, setClients] = useState<Client[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionsThisWeek, setSessionsThisWeek] = useState(0);
  
  // Dialog states
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // Session prep state
  const [prepClientId, setPrepClientId] = useState<string | null>(null);
  const [sessionPrep, setSessionPrep] = useState<string | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [prepGeneratedAt, setPrepGeneratedAt] = useState<Date | null>(null);
  
  // Upgrade modal state
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<'limit_reached' | 'approaching_limit' | 'upgrade'>('upgrade');

  // Chat and video state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatClient, setChatClient] = useState<{ therapistClientId: string; name: string } | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoClient, setVideoClient] = useState<{ therapistClientId: string; name: string } | null>(null);

  // Handle subscription success/cancel from URL params
  useEffect(() => {
    const subscriptionParam = searchParams.get('subscription');
    if (subscriptionParam === 'success') {
      toast({ title: t('subscription.activatedTitle'), description: t('subscription.activatedDesc') });
      checkSubscription();
      navigate('/therapist', { replace: true });
    } else if (subscriptionParam === 'cancelled') {
      toast({ title: t('subscription.cancelledTitle'), description: t('subscription.cancelledDesc'), variant: 'destructive' });
      navigate('/therapist', { replace: true });
    }
  }, [searchParams, toast, navigate, checkSubscription]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) { navigate('/auth'); return; }
      if (userRole !== 'therapist' && userRole !== 'admin') { navigate('/dashboard'); return; }
    }
  }, [user, userRole, authLoading, navigate]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    
    const { data: clientsData } = await supabase
      .from('therapist_clients')
      .select('id, client_user_id, status, connected_at, invited_at, settings')
      .eq('therapist_user_id', user.id)
      .order('connected_at', { ascending: false, nullsFirst: false });

    if (clientsData && clientsData.length > 0) {
      // Fetch unread message counts for all active clients in one query
      const activeClientIds = clientsData.filter(c => c.status === 'active').map(c => c.id);
      let unreadByClientId: Record<string, number> = {};
      if (activeClientIds.length > 0) {
        const { data: msgData } = await supabase
          .from('therapist_client_messages')
          .select('therapist_client_id, sender_id')
          .in('therapist_client_id', activeClientIds)
          .is('read_at', null)
          .neq('sender_id', user.id);
        if (msgData) {
          msgData.forEach(m => {
            unreadByClientId[m.therapist_client_id] = (unreadByClientId[m.therapist_client_id] || 0) + 1;
          });
        }
      }

      // Parallel fetch per-client data (replaces N+1 serial loop)
      const enrichedClients: Client[] = (await Promise.all(
        clientsData.map(async (client, idx) => {
          const { data: profileData } = await supabase.rpc('get_client_profile_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: client.client_user_id
          });

          const fallbackName = `Client ${idx + 1}`;
          const customLabel = (client.settings as any)?.custom_label as string | null;
          const resolvedNickname = customLabel || profileData?.[0]?.nickname || fallbackName;
          const clientProfile = { nickname: resolvedNickname };

          if (client.status !== 'active') {
            return { ...client, profile: clientProfile, therapistClientId: client.id };
          }

          const [checkInsResult, flagsResult, assignmentsResult] = await Promise.all([
            supabase.rpc('get_client_checkins_for_therapist', {
              p_therapist_id: user.id,
              p_client_id: client.client_user_id,
              p_limit: 7
            }),
            supabase.rpc('get_client_risk_flags_for_therapist', {
              p_therapist_id: user.id,
              p_client_id: client.client_user_id
            }),
            supabase
              .from('therapist_assignments')
              .select('id, status')
              .eq('client_id', client.client_user_id)
              .eq('therapist_id', user.id),
          ]);

          const checkInData = checkInsResult.data;
          const flagData = flagsResult.data;
          const assignmentData = assignmentsResult.data;

          let lastCheckIn = null;
          let moodTrend: 'up' | 'down' | 'stable' = 'stable';

          if (checkInData && checkInData.length > 0) {
            lastCheckIn = checkInData[0];
            if (checkInData.length >= 3) {
              const recentAvg = checkInData.slice(0, 3).reduce((a, b) => a + b.mood_int, 0) / 3;
              const olderAvg = checkInData.slice(-3).reduce((a, b) => a + b.mood_int, 0) / Math.min(3, checkInData.length);
              if (recentAvg - olderAvg > 0.5) moodTrend = 'up';
              else if (olderAvg - recentAvg > 0.5) moodTrend = 'down';
            }
          }

          // Engagement score inputs
          const now = new Date();
          const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
          const checkInCount14Days = checkInData
            ? checkInData.filter(c => new Date(c.created_at) >= fourteenDaysAgo).length
            : 0;
          const daysSinceLastCheckIn = lastCheckIn
            ? Math.floor((now.getTime() - new Date(lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24))
            : null;
          const totalAssignments = assignmentData?.length || 0;
          const completedAssignments = assignmentData?.filter(a => a.status === 'completed').length || 0;
          const { level: engagementLevel } = computeEngagement({
            checkInCount14Days,
            completedAssignments,
            totalAssignments,
            daysSinceLastCheckIn,
          });

          return {
            ...client,
            profile: clientProfile,
            lastCheckIn,
            moodTrend,
            hasRiskFlag: flagData && flagData.some(f => !f.resolved),
            assignmentCount: totalAssignments,
            pendingAssignments: assignmentData?.filter(a => a.status !== 'completed').length || 0,
            therapistClientId: client.id,
            unreadMessages: unreadByClientId[client.id] || 0,
            checkInCount14Days,
            engagementLevel,
          };
        })
      )).filter(Boolean) as Client[];

      setClients(enrichedClients);
    }

    const { data: assignmentsData } = await supabase
      .from('therapist_assignments')
      .select('*')
      .eq('therapist_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (assignmentsData) {
      // Batch-fetch all client profiles in a single query instead of N serial queries
      const uniqueClientIds = [...new Set(assignmentsData.map(a => a.client_id).filter(Boolean))];
      const profileMap: Record<string, string | null> = {};
      if (uniqueClientIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('client_profiles_safe')
          .select('id, nickname')
          .in('id', uniqueClientIds);
        if (profilesData) {
          for (const p of profilesData) profileMap[p.id] = p.nickname;
        }
      }
      const enrichedAssignments: Assignment[] = assignmentsData.map(assignment => ({
        ...assignment,
        client: assignment.client_id && profileMap[assignment.client_id] !== undefined
          ? { nickname: profileMap[assignment.client_id] }
          : undefined,
      }));
      setAssignments(enrichedAssignments);
    }

    const { data: tracksData } = await supabase.from('tracks').select('id, name, description').order('name');
    if (tracksData) setTracks(tracksData);

    const { data: skillsData } = await supabase.from('skill_library').select('id, name, category').eq('is_active', true).order('name');
    if (skillsData) setSkills(skillsData);

    // Sessions this week
    const weekStart = startOfWeek(new Date());
    const weekEnd = endOfWeek(new Date());
    const { count: sessionCount } = await supabase
      .from('therapist_client_video_sessions' as any)
      .select('id', { count: 'exact', head: true })
      .eq('status', 'scheduled')
      .gte('scheduled_for', weekStart.toISOString())
      .lte('scheduled_for', weekEnd.toISOString());
    setSessionsThisWeek(sessionCount ?? 0);

    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user && (userRole === 'therapist' || userRole === 'admin')) fetchData();
  }, [user, userRole, fetchData]);

  const handleInviteClient = async (email: string) => {
    if (!canAddClient) {
      setUpgradeReason('limit_reached');
      setUpgradeModalOpen(true);
      return;
    }
    
    setInviting(true);
    
    // Use secure RPC function for email lookup (therapist/admin only)
    const { data: profileData, error: lookupError } = await supabase
      .rpc('lookup_profile_by_email', { _email: email.toLowerCase().trim() });

    if (lookupError) {
      console.error('Lookup error:', lookupError);
      // Check if it's an authorization error
      if (lookupError.message?.includes('Unauthorized') || lookupError.code === '42501') {
        toast({ 
          title: "Authorization Error", 
          description: "Your account doesn't have permission to invite clients. Please ensure you're registered as a therapist.", 
          variant: "destructive" 
        });
      } else {
        toast({ 
          title: "Lookup Failed", 
          description: lookupError.message || "Failed to search for user. Please try again.", 
          variant: "destructive" 
        });
      }
      setInviting(false);
      return;
    }

    if (!profileData || profileData.length === 0) {
      toast({ 
        title: "User not found", 
        description: "No user found with this email. They must sign up for THERALINK first.", 
        variant: "destructive" 
      });
      setInviting(false);
      return;
    }

    const foundUser = profileData[0];

    const { data: existing } = await supabase.from('therapist_clients').select('id').eq('therapist_user_id', user!.id).eq('client_user_id', foundUser.id).single();

    if (existing) {
      toast({ title: "Already connected", description: "This user is already in your client list.", variant: "destructive" });
      setInviting(false);
      return;
    }

    const { error } = await supabase.from('therapist_clients').insert({ therapist_user_id: user!.id, client_user_id: foundUser.id, status: 'pending' });

    if (error) {
      toast({ title: "Error", description: "Failed to send invitation.", variant: "destructive" });
    } else {
      toast({ title: "Invitation sent", description: "The client will see your invitation in their app." });
      setInviteOpen(false);
      fetchData();
    }
    setInviting(false);
  };

  const handleCreateAssignment = async (data: { clientIds: string[]; type: string; itemId: string; title: string; instructions: string; dueDate: string }) => {
    setAssigning(true);
    try {
      const results = await Promise.all(
        data.clientIds.map(clientId =>
          supabase.from('therapist_assignments').insert({
            therapist_id: user!.id,
            client_id: clientId,
            assignment_type: data.type || 'custom',
            assignment_id: data.itemId || null,
            title: data.title.trim(),
            instructions: data.instructions.trim() || null,
            due_date: data.dueDate || null,
          })
        )
      );
      const failed = results.filter(r => r.error).length;
      if (failed > 0) {
        toast({ title: t('assignments.bulkAssignError'), variant: "destructive" });
      } else {
        const count = data.clientIds.length;
        toast({ title: t('assignments.bulkAssignSuccess', { count }) });
        setAssignOpen(false);
        fetchData();
      }
    } catch {
      toast({ title: "Error", description: "Failed to create assignment.", variant: "destructive" });
    }
    setAssigning(false);
  };

  const [activeTab, setActiveTab] = useState('clients');

  const handleGenerateSessionPrep = useCallback(async (clientId: string) => {
    setPrepClientId(clientId);
    setPrepLoading(true);
    setSessionPrep(null);
    setPrepGeneratedAt(null);
    // Switch to session-prep tab so user can see the result
    setActiveTab('session-prep');

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const freshToken = sessionData?.session?.access_token;
      const { data, error } = await supabase.functions.invoke('generate-session-prep', {
        body: { clientId },
        headers: freshToken ? { Authorization: `Bearer ${freshToken}` } : undefined,
      });
      if (error) throw error;
      setSessionPrep(data.summary);
      const now = new Date();
      setPrepGeneratedAt(now);

      // Persist the generated prep into therapist_clients.settings for caching
      setClients(prev => {
        const client = prev.find(c => c.client_user_id === clientId);
        if (!client) return prev;
        const existingSettings = (client as any).settings && typeof (client as any).settings === 'object'
          ? (client as any).settings as Record<string, unknown>
          : {};
        const newSettings = {
          ...existingSettings,
          lastPrepSummary: { content: data.summary, generatedAt: now.toISOString() },
        };
        supabase
          .from('therapist_clients')
          .update({ settings: newSettings as any })
          .eq('id', client.therapistClientId || client.id);
        return prev.map(c =>
          c.client_user_id === clientId ? { ...c, settings: newSettings } : c
        );
      });
    } catch (err) {
      console.error('Error generating session prep:', err);
      toast({ title: "Error", description: "Failed to generate session prep.", variant: "destructive" });
    } finally {
      setPrepLoading(false);
    }
  }, [toast]);

  // Load cached session prep when a client is selected from Session Prep tab
  const handleSessionPrepClientSelect = useCallback((clientId: string) => {
    setPrepClientId(clientId);
    // Try loading cached prep first
    setClients(prev => {
      const client = prev.find(c => c.client_user_id === clientId);
      const cached = (client as any)?.settings?.lastPrepSummary as { content: string; generatedAt: string } | undefined;
      if (cached?.content) {
        setSessionPrep(cached.content);
        setPrepGeneratedAt(new Date(cached.generatedAt));
      } else {
        setSessionPrep(null);
        setPrepGeneratedAt(null);
        // Auto-generate if no cache
        handleGenerateSessionPrep(clientId);
      }
      return prev;
    });
  }, [handleGenerateSessionPrep]);

  const handleRemoveClient = async (clientUserId: string) => {
    const { error } = await supabase
      .from('therapist_clients')
      .delete()
      .eq('therapist_user_id', user!.id)
      .eq('client_user_id', clientUserId);

    if (error) {
      toast({ title: "Error", description: "Failed to remove client.", variant: "destructive" });
    } else {
      toast({ title: "Client removed", description: "The client has been removed from your list." });
      fetchData();
    }
  };

  const activeClients = clients.filter(c => c.status === 'active');
  const pendingClients = clients.filter(c => c.status === 'pending');

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <TherapistHeader
        onInviteClient={() => setInviteOpen(true)}
        onNewAssignment={() => setAssignOpen(true)}
      />

      <main className="flex-1 container mx-auto px-4 sm:px-5 py-6 sm:py-8 space-y-6">
        {/* Greeting bar */}
        <GreetingBar activeClients={activeClients} nickname={profile?.nickname} />

        <TherapistStatsGrid 
          activeClients={activeClients} 
          pendingClients={pendingClients} 
          assignments={assignments}
          sessionsThisWeek={sessionsThisWeek}
        />

        {subscriptionStatus && (
          <SubscriptionStatusBanner
            tier={subscriptionStatus.tier}
            currentClientCount={subscriptionStatus.currentClientCount}
            clientLimit={subscriptionStatus.clientLimit}
            usagePercentage={usagePercentage}
            isNearLimit={isNearLimit}
            onUpgrade={() => { setUpgradeReason('upgrade'); setUpgradeModalOpen(true); }}
          />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl overflow-x-auto scrollbar-hide">
              <TabsList className="h-auto bg-transparent p-0 gap-0.5">
                <TabsTrigger value="clients" className="text-[11px] px-3 py-1.5 rounded-lg gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground">
                  <Users className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('tabs.clients')}</span>
                </TabsTrigger>
                <TabsTrigger value="assignments" className="text-[11px] px-3 py-1.5 rounded-lg gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground">
                  <Clipboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('tabs.assignments')}</span>
                </TabsTrigger>
                <TabsTrigger value="insights" className="text-[11px] px-3 py-1.5 rounded-lg gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground">
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('tabs.insights')}</span>
                </TabsTrigger>
                <TabsTrigger value="session-prep" className="text-[11px] px-3 py-1.5 rounded-lg gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('tabs.sessionPrep')}</span>
                </TabsTrigger>
                <TabsTrigger value="workspace" className="text-[11px] px-3 py-1.5 rounded-lg gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('tabs.workspace')}</span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Secondary tabs in "More" dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={['moderation', 'verification', 'subscription'].includes(activeTab) ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 w-8 p-0 shrink-0 rounded-full"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => setActiveTab('moderation')}>
                  <Shield className="h-4 w-4 mr-2" />
                  {t('tabs.moderation')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActiveTab('verification')}>
                  <BadgeCheck className="h-4 w-4 mr-2" />
                  {t('tabs.verification')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActiveTab('subscription')}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  {t('tabs.subscription')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="flex gap-2 flex-wrap pt-2">
            <InviteClientDialog open={inviteOpen} onOpenChange={setInviteOpen} onInvite={handleInviteClient} isInviting={inviting} />
            <CreateAssignmentDialog open={assignOpen} onOpenChange={setAssignOpen} activeClients={activeClients} tracks={tracks} skills={skills} onCreateAssignment={handleCreateAssignment} isCreating={assigning} />
          </div>

          <TabsContent value="clients" className="space-y-4">
          <ClientsTab
              onRefresh={fetchData}
              activeClients={activeClients}
              pendingClients={pendingClients}
              therapistId={user!.id}
              onInviteClick={() => setInviteOpen(true)}
              onChat={(c) => { setChatClient(c); setChatOpen(true); }}
              onVideo={(c) => { setVideoClient(c); setVideoModalOpen(true); }}
              onGeneratePrep={handleGenerateSessionPrep}
              onRemoveClient={handleRemoveClient}
              onNameChange={(clientUserId, newName) => {
                setClients(prev => prev.map(c =>
                  c.client_user_id === clientUserId
                    ? { ...c, profile: { ...c.profile, nickname: newName } }
                    : c
                ));
              }}
            />
          </TabsContent>

          <TabsContent value="assignments" className="space-y-4">
            <AssignmentsTab assignments={assignments} onCreateClick={() => setAssignOpen(true)} onRefresh={fetchData} />
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <TherapistInsightDashboard activeClients={activeClients} />
          </TabsContent>

          <TabsContent value="session-prep" className="space-y-4">
            <SessionPrepTab
              activeClients={activeClients}
              selectedClientId={prepClientId}
              onClientSelect={handleSessionPrepClientSelect}
              onGenerate={() => prepClientId && handleGenerateSessionPrep(prepClientId)}
              sessionPrep={sessionPrep}
              isLoading={prepLoading}
              generatedAt={prepGeneratedAt}
            />
          </TabsContent>

          <TabsContent value="workspace" className="space-y-4">
            <TherapistWorkspace activeClients={activeClients} />
          </TabsContent>

          <TabsContent value="moderation" className="space-y-4">
            <ModerationTab />
          </TabsContent>

          <TabsContent value="verification" className="space-y-6">
            <VerificationStatus />
            <CredentialSubmissionForm />
          </TabsContent>

          <TabsContent value="subscription" className="space-y-4">
            <TherapistSubscriptionCard />
          </TabsContent>
        </Tabs>
      </main>

      <TherapistOnboardingTour />
      <TherapistUpgradeModal open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen} reason={upgradeReason} />

      {chatClient && (
        <ChatDrawer open={chatOpen} onOpenChange={setChatOpen} therapistClientId={chatClient.therapistClientId} otherPartyName={chatClient.name} />
      )}

      {videoClient && (
        <ScheduleVideoModal open={videoModalOpen} onOpenChange={setVideoModalOpen} therapistClientId={videoClient.therapistClientId} clientName={videoClient.name} />
      )}

      <MobileBottomNav />
    </div>
  );
}
