import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { startOfWeek, endOfWeek } from 'date-fns';
import { computeEngagement } from '@/components/therapist/engagementUtils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import {
  TherapistLayout,
  TherapistStatsGrid,
  SubscriptionStatusBanner,
  AddClientDialog,
  CreateAssignmentDialog,
  TherapistOnboardingTour,
  ClientListTable,
  ClientsTab,
  CaseloadHealth,
  TodaysFocusPanel,
  TherapistTaskManager,
  TherapistWorkspace,
  TherapistAdminView,
  TherapistUpgradeModal,
  ClientDetailSheet,
} from '@/components/therapist';
import { PracticeInsightsGrid } from '@/components/therapist/PracticeInsightsGrid';
import { HomeView } from '@/components/therapist/dashboard';
import { TherapistSettingsView } from '@/components/therapist/TherapistSettingsView';
import { FirstClientGuide } from '@/components/therapist/FirstClientGuide';
import { TherapistEmptyState } from '@/components/therapist/TherapistEmptyState';

import type { Client, Assignment, Track, Skill } from '@/components/therapist';
import type { TherapistView } from '@/components/therapist/TherapistSidebar';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { ChatDrawer, ScheduleVideoModal } from '@/components/communication';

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
    isLapsed,
    checkSubscription,
    openCustomerPortal,
  } = useTherapistSubscription();

  const [activeView, setActiveView] = useState<TherapistView>('dashboard');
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
  const [assignDefaultClientIds, setAssignDefaultClientIds] = useState<string[]>([]);

  const [assigning, setAssigning] = useState(false);

  // Session prep state
  const [prepClientId, setPrepClientId] = useState<string | null>(null);
  const [sessionPrep, setSessionPrep] = useState<string | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [prepGeneratedAt, setPrepGeneratedAt] = useState<Date | null>(null);

  // Upgrade modal
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<'limit_reached' | 'approaching_limit' | 'upgrade'>('upgrade');

  // Chat and video
  const [chatOpen, setChatOpen] = useState(false);
  const [chatClient, setChatClient] = useState<{ therapistClientId: string; name: string } | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoClient, setVideoClient] = useState<{ therapistClientId: string; name: string } | null>(null);

  // Client detail sheet (for dashboard quick-peek)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // First-client guided flow (one-screen modal after onboarding)
  const [firstClientGuideOpen, setFirstClientGuideOpen] = useState(false);
  const [emptyStateBypassed, setEmptyStateBypassed] = useState(false);
  // URL param handlers
  useEffect(() => {
    const chatId = searchParams.get('chat');
    if (chatId && clients.length > 0) {
      const client = clients.find(c => c.therapistClientId === chatId);
      if (client) {
        setChatClient({ therapistClientId: chatId, name: client.profile.nickname || 'Client' });
        setChatOpen(true);
      }
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('chat');
      navigate(`/therapist${newParams.toString() ? `?${newParams.toString()}` : ''}`, { replace: true });
    }
  }, [searchParams, clients, navigate]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const clientParam = searchParams.get('client');
    if (tabParam === 'sessionPrep') {
      setActiveView('clients');
      if (clientParam) handleSessionPrepClientSelect(clientParam);
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tab');
      newParams.delete('client');
      navigate(`/therapist${newParams.toString() ? `?${newParams.toString()}` : ''}`, { replace: true });
    } else if (tabParam === 'workspace') {
      setActiveView('workspace');
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tab');
      navigate(`/therapist${newParams.toString() ? `?${newParams.toString()}` : ''}`, { replace: true });
    }
  }, [searchParams, navigate]);

  const handleOpenChat = useCallback((info: { therapistClientId: string; name: string }) => {
    setChatClient(info);
    setChatOpen(true);
  }, []);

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
      // Strict status gate: never render the console for non-approved therapists.
      if (userRole === 'therapist') {
        (async () => {
          const { data: appRow } = await supabase
            .from('therapist_applications')
            .select('status')
            .eq('user_id', user.id)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          const status = (appRow as any)?.status;
          if (status === 'pending') { navigate('/therapist-pending', { replace: true }); return; }
          if (status === 'rejected' || !status) { navigate('/become-therapist', { replace: true }); return; }
          // approved → allow through, run welcome check
          if (profile && !(profile as any).therapist_welcome_seen_at) {
            navigate('/therapist/welcome', { replace: true });
          }
        })();
      }
    }
  }, [user, userRole, profile, authLoading, navigate]);

  // Seed an interactive demo client once, so the dashboard is never empty.
  useEffect(() => {
    if (!user || !profile || (profile as any).has_demo_client) return;
    (supabase as any).rpc('seed_demo_client', { p_therapist_id: user.id }).then(() => {
      // Refresh visible client list once seeded.
      fetchData?.();
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const { data: clientsData } = await supabase
      .from('therapist_clients')
      .select('id, client_user_id, external_client_id, status, connected_at, invited_at, settings, is_locked_by_billing')
      .eq('therapist_user_id', user.id)
      .order('connected_at', { ascending: false, nullsFirst: false });

    if (clientsData && clientsData.length > 0) {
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

      const enrichedClients: Client[] = (await Promise.all(
        clientsData.map(async (client, idx) => {
          const isExternal = !!client.external_client_id && !client.client_user_id;
          const lookupId = isExternal ? client.external_client_id! : client.client_user_id!;

          const { data: profileData } = await supabase.rpc('get_client_profile_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: lookupId
          });

          const fallbackName = `Client ${idx + 1}`;
          const customLabel = (client.settings as any)?.custom_label as string | null;
          const resolvedNickname = customLabel || profileData?.[0]?.nickname || fallbackName;
          const clientProfile = { nickname: resolvedNickname };

          if (client.status !== 'active') {
            return { ...client, client_user_id: lookupId, external_client_id: client.external_client_id, is_external: isExternal, profile: clientProfile, therapistClientId: client.id, isLockedByBilling: !!(client as any).is_locked_by_billing };
          }

          // External clients don't have platform data — skip clinical fetches
          if (isExternal) {
            return {
              ...client,
              client_user_id: lookupId,
              external_client_id: client.external_client_id,
              is_external: true,
              profile: clientProfile,
              therapistClientId: client.id,
              engagementLevel: 'medium' as const,
              unreadMessages: 0,
              isLockedByBilling: !!(client as any).is_locked_by_billing,
            };
          }


          const [checkInsResult, flagsResult, assignmentsResult] = await Promise.all([
            supabase.rpc('get_client_checkins_for_therapist', {
              p_therapist_id: user.id,
              p_client_id: lookupId,
              p_limit: 7
            }),
            supabase.rpc('get_client_risk_flags_for_therapist', {
              p_therapist_id: user.id,
              p_client_id: lookupId
            }),
            supabase
              .from('therapist_assignments')
              .select('id, status')
              .eq('client_id', lookupId)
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
              const recentAvg = checkInData.slice(0, 3).reduce((a: number, b: any) => a + b.mood_int, 0) / 3;
              const olderAvg = checkInData.slice(-3).reduce((a: number, b: any) => a + b.mood_int, 0) / Math.min(3, checkInData.length);
              if (recentAvg - olderAvg > 0.5) moodTrend = 'up';
              else if (olderAvg - recentAvg > 0.5) moodTrend = 'down';
            }
          }

          const now = new Date();
          const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
          const checkInCount14Days = checkInData
            ? checkInData.filter((c: any) => new Date(c.created_at) >= fourteenDaysAgo).length
            : 0;
          const daysSinceLastCheckIn = lastCheckIn
            ? Math.floor((now.getTime() - new Date(lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24))
            : null;
          const totalAssignments = assignmentData?.length || 0;
          const completedAssignments = assignmentData?.filter((a: any) => a.status === 'completed').length || 0;
          const { level: engagementLevel } = computeEngagement({
            checkInCount14Days,
            completedAssignments,
            totalAssignments,
            daysSinceLastCheckIn,
          });

          return {
            ...client,
            client_user_id: lookupId,
            external_client_id: client.external_client_id,
            is_external: isExternal,
            profile: clientProfile,
            lastCheckIn,
            moodTrend,
            hasRiskFlag: flagData && flagData.some((f: any) => !f.resolved),
            assignmentCount: totalAssignments,
            pendingAssignments: assignmentData?.filter((a: any) => a.status !== 'completed').length || 0,
            therapistClientId: client.id,
            unreadMessages: unreadByClientId[client.id] || 0,
            checkInCount14Days,
            engagementLevel,
            isLockedByBilling: !!(client as any).is_locked_by_billing,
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

  // Realtime: refresh when therapist-scoped tables change so the dashboard
  // updates without requiring a browser refresh.
  useEffect(() => {
    if (!user || (userRole !== 'therapist' && userRole !== 'admin')) return;
    const tables = [
      'therapist_clients',
      'session_requests',
      'therapist_assignments',
      'therapist_session_notes',
      'risk_flags',
      'therapist_client_messages',
    ];
    const channels = tables.map((tbl) =>
      supabase
        .channel(`therapist-${tbl}-${user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: tbl },
          () => fetchData(),
        )
        .subscribe(),
    );
    return () => {
      channels.forEach((c) => supabase.removeChannel(c));
    };
  }, [user, userRole, fetchData]);

  const handleInviteClient = async (email: string) => {
    if (!canAddClient) {
      setUpgradeReason('limit_reached');
      setUpgradeModalOpen(true);
      return;
    }
    setInviting(true);
    const { data: profileData, error: lookupError } = await supabase
      .rpc('lookup_profile_by_email', { _email: email.toLowerCase().trim() });
    if (lookupError) {
      toast({ title: "Authorization Error", description: lookupError.message || "Failed to search for user.", variant: "destructive" });
      setInviting(false);
      return;
    }
    if (!profileData || profileData.length === 0) {
      toast({ title: "User not found", description: "No user found with this email. They must sign up for THERALINK first.", variant: "destructive" });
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

  const handleAddExternal = async (data: { displayName: string; email?: string; phone?: string; notes?: string }) => {
    if (!canAddClient) {
      setUpgradeReason('limit_reached');
      setUpgradeModalOpen(true);
      return;
    }
    setInviting(true);
    try {
      const { data: extClient, error: extError } = await supabase
        .from('external_clients')
        .insert({
          therapist_user_id: user!.id,
          display_name: data.displayName,
          email: data.email || null,
          phone: data.phone || null,
          notes: data.notes || null,
        })
        .select('id')
        .single();
      if (extError) throw extError;

      const { error: tcError } = await supabase
        .from('therapist_clients')
        .insert({
          therapist_user_id: user!.id,
          external_client_id: extClient.id,
          status: 'active',
          connected_at: new Date().toISOString(),
        } as any);
      if (tcError) throw tcError;

      // If an email was provided, send a Theralink invitation that auto-connects them on signup.
      let inviteSent = false;
      if (data.email) {
        const { error: inviteErr } = await supabase.functions.invoke(
          'send-external-client-invite',
          { body: { externalClientId: extClient.id } },
        );
        if (inviteErr) {
          console.error('invite send error', inviteErr);
          toast({
            title: 'Client added — invite not sent',
            description: 'We saved the client but couldn\'t email the invitation. You can resend it later.',
            variant: 'destructive',
          });
        } else {
          inviteSent = true;
        }
      }

      toast({
        title: inviteSent ? 'Client added & invited' : 'Client added',
        description: inviteSent
          ? `${data.displayName} will be connected to you when they sign up.`
          : `${data.displayName} has been added to your client list.`,
      });
      setInviteOpen(false);
      fetchData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to add external client.", variant: "destructive" });
    }
    setInviting(false);
  };

  const handleRemoveClient = useCallback(async (therapistClientId: string) => {
    if (!user) return;
    try {
      // Fetch the row first so we can also clean up any external_clients record.
      const { data: row, error: fetchErr } = await supabase
        .from('therapist_clients')
        .select('id, external_client_id, client_user_id, therapist_user_id')
        .eq('id', therapistClientId)
        .eq('therapist_user_id', user.id)
        .maybeSingle();
      if (fetchErr) throw fetchErr;
      if (!row) throw new Error('Client not found');

      const { error } = await supabase
        .from('therapist_clients')
        .delete()
        .eq('id', row.id)
        .eq('therapist_user_id', user.id);
      if (error) throw error;

      // For external clients, also remove the underlying external_clients record
      // so it disappears completely from the list.
      if (row.external_client_id) {
        await supabase.from('external_clients').delete().eq('id', row.external_client_id);
      }

      toast({ title: 'Client removed', description: 'The client has been removed from your list.' });
      setClients(prev => prev.filter(c =>
        (c.therapistClientId ?? c.id) !== therapistClientId,
      ));
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to remove client.', variant: 'destructive' });
    }
  }, [user, toast, fetchData]);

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
        toast({ title: t('assignments.bulkAssignSuccess', { count: data.clientIds.length }) });
        setAssignOpen(false);
        fetchData();
      }
    } catch {
      toast({ title: "Error", description: "Failed to create assignment.", variant: "destructive" });
    }
    setAssigning(false);
  };

  const handleGenerateSessionPrep = useCallback(async (clientId: string) => {
    setPrepClientId(clientId);
    setPrepLoading(true);
    setSessionPrep(null);
    setPrepGeneratedAt(null);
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

  const handleSessionPrepClientSelect = useCallback((clientId: string) => {
    setPrepClientId(clientId);
    setClients(prev => {
      const client = prev.find(c => c.client_user_id === clientId);
      const cached = (client as any)?.settings?.lastPrepSummary as { content: string; generatedAt: string } | undefined;
      if (cached?.content) {
        setSessionPrep(cached.content);
        setPrepGeneratedAt(new Date(cached.generatedAt));
      } else {
        setSessionPrep(null);
        setPrepGeneratedAt(null);
        handleGenerateSessionPrep(clientId);
      }
      return prev;
    });
  }, [handleGenerateSessionPrep]);

  const activeClients = clients.filter(c => c.status === 'active');
  const pendingClients = clients.filter(c => c.status === 'pending');
  const hasAnyClient = activeClients.length > 0 || pendingClients.length > 0;

  // Note: the first-client invite now lives at the end of the therapist
  // onboarding flow (TherapistIntake step 6), so we no longer auto-open
  // the FirstClientGuide modal here. The TherapistEmptyState below still
  // surfaces a single, clear "Add your first client" CTA for therapists
  // who skipped onboarding's invite step.

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  const greeting = profile?.nickname ? `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${profile.nickname}` : 'Welcome back';

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        if (!hasAnyClient && !emptyStateBypassed) {
          return (
            <TherapistEmptyState
              onAddFirstClient={() => setFirstClientGuideOpen(true)}
              onBrowseAnyway={() => setEmptyStateBypassed(true)}
            />
          );
        }
        return (
          <>
            {subscriptionStatus && isLapsed && (
              <div className="px-4 sm:px-6 lg:px-8 pt-4 max-w-[1280px] mx-auto w-full">
                <SubscriptionStatusBanner
                  tier={subscriptionStatus.tier}
                  currentClientCount={subscriptionStatus.currentClientCount}
                  clientLimit={subscriptionStatus.clientLimit}
                  usagePercentage={usagePercentage}
                  isNearLimit={isNearLimit}
                  isLapsed={isLapsed}
                  onUpgrade={openCustomerPortal}
                  onManageBilling={openCustomerPortal}
                />
              </div>
            )}
            <HomeView

              activeClients={activeClients}
              assignments={assignments}
              sessionsThisWeek={sessionsThisWeek}
              onSelectClient={(client) => setSelectedClient(client)}
              onInviteClick={() => setInviteOpen(true)}
              onJumpToInsights={() => setActiveView('clients')}
            />
          </>
        );


      case 'clients':
        return (
          <div className="p-4 sm:p-6">
            <ClientsTab
              activeClients={activeClients}
              pendingClients={clients.filter(c => c.status === 'pending')}
              therapistId={user!.id}
              onInviteClick={() => setInviteOpen(true)}
              onChat={(info) => handleOpenChat(info)}
              onVideo={(info) => { setVideoClient(info); setVideoModalOpen(true); }}
              onGeneratePrep={(clientId) => handleSessionPrepClientSelect(clientId)}
              onRemoveClient={handleRemoveClient}
              onNameChange={undefined}
              onAssignExercise={(clientUserId) => {
                setAssignDefaultClientIds([clientUserId]);
                setAssignOpen(true);
              }}
              onRefresh={fetchData}

              allAssignments={assignments}
              prepClientId={prepClientId}
              sessionPrep={sessionPrep}
              prepLoading={prepLoading}
              prepGeneratedAt={prepGeneratedAt}
              onPrepClientSelect={handleSessionPrepClientSelect}
              onGenerateSessionPrep={handleGenerateSessionPrep}
            />
            <AddClientDialog open={inviteOpen} onOpenChange={setInviteOpen} onInvite={handleInviteClient} onAddExternal={handleAddExternal} isInviting={inviting} />
          </div>
        );

      case 'tasks':
        return <TherapistTaskManager clients={activeClients} />;

      case 'workspace':
        return (
          <div className="p-4 sm:p-6">
            <TherapistWorkspace activeClients={activeClients} />
          </div>
        );

      case 'admin':
        return <TherapistAdminView />;

      case 'settings':
        return <TherapistSettingsView />;

      default:
        return null;
    }
  };

  return (
    <>
      <TherapistLayout activeView={activeView} onViewChange={setActiveView}>
        {renderView()}
      </TherapistLayout>

      <TherapistOnboardingTour />
      <TherapistUpgradeModal open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen} reason={upgradeReason} />
      <AddClientDialog open={inviteOpen} onOpenChange={setInviteOpen} onInvite={handleInviteClient} onAddExternal={handleAddExternal} isInviting={inviting} />
      <FirstClientGuide
        open={firstClientGuideOpen}
        onOpenChange={setFirstClientGuideOpen}
        onInvite={async (email) => {
          await handleInviteClient(email);
          // close the guide if the invite resolved successfully — handleInviteClient
          // already closes the AddClientDialog state via setInviteOpen(false) only
          // when it succeeds, so mirror that by checking inviting flag on next tick.
          setFirstClientGuideOpen(false);
        }}
        isInviting={inviting}
      />

      {chatClient && (
        <ChatDrawer open={chatOpen} onOpenChange={setChatOpen} therapistClientId={chatClient.therapistClientId} otherPartyName={chatClient.name} viewerRole="therapist" />
      )}

      {videoClient && (
        <ScheduleVideoModal open={videoModalOpen} onOpenChange={setVideoModalOpen} therapistClientId={videoClient.therapistClientId} clientName={videoClient.name} />
      )}

      {selectedClient && (
        <ClientDetailSheet
          client={selectedClient}
          open={!!selectedClient}
          onOpenChange={(open) => { if (!open) setSelectedClient(null); }}
          onChat={(info) => {
            setSelectedClient(null);
            handleOpenChat(info);
          }}
        />
      )}

      <CreateAssignmentDialog
        open={assignOpen}
        onOpenChange={(open) => {
          setAssignOpen(open);
          if (!open) setAssignDefaultClientIds([]);
        }}
        activeClients={activeClients}
        tracks={tracks}
        skills={skills}
        onCreateAssignment={handleCreateAssignment}
        isCreating={assigning}
        hideTrigger
        defaultClientIds={assignDefaultClientIds}
      />

      <MobileBottomNav />
    </>
  );
}

