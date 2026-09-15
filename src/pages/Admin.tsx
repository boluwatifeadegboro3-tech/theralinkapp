import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, UserCheck, MessageSquare, Shield } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  AnalyticsDashboard, 
  FunnelAnalyticsDashboard, 
  DemographicInsightsTab,
  ModeratorAssignmentsTab, 
  VerificationRequestsTab,
  ProfileChangesTab,
  TherapistApplicationsTab,
  AdminHeader,
  AdminStatsGrid,
  UsersTab,
  RiskFlagsTab,
  AgendasTab,
  CirclesTab,
  TracksTab,
  FeedbackTab,
  EarlyAccessTab,
  CircleWaitlistTab,
} from '@/components/admin';
import type { 
  Profile, 
  UserRole, 
  RiskFlag, 
  AgendaTemplate, 
  Circle, 
  Track, 
  TrackAssignment,
  AdminStats,
  RoleFilter,
  RoleCounts,
} from '@/components/admin';

export default function Admin() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [featureGrants, setFeatureGrants] = useState<{ user_id: string; expires_at: string | null }[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [agendaTemplates, setAgendaTemplates] = useState<AgendaTemplate[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [trackAssignments, setTrackAssignments] = useState<TrackAssignment[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeCheckIns: 0,
    activeCircleMembers: 0,
    unresolvedFlags: 0,
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');

  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && userRole !== 'admin') {
      navigate('/dashboard');
      return;
    }
  }, [user, userRole, authLoading, navigate]);

  useEffect(() => {
    if (user && userRole === 'admin') {
      fetchData();
    }
  }, [user, userRole]);

  const fetchData = async () => {
    setLoading(true);

    const [
      { data: profileData },
      { data: roleData },
      { data: flagData },
      { data: agendaData },
      { data: circleData },
      { data: trackData },
      { data: assignmentData },
      { data: grantsData },
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('user_roles').select('*'),
      supabase.from('risk_flags').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('agenda_templates').select('id, agenda_title, objective, phase, topic_category').order('phase', { ascending: true }),
      supabase.from('circles').select('id, title, topic, agenda_template_id, moderator_user_id').order('title'),
      supabase.from('tracks').select('id, name, description').order('name'),
      supabase.from('moderator_track_assignments').select('id, track_id, moderator_user_id'),
      supabase.from('user_feature_grants').select('user_id, expires_at').eq('grant_type', 'premium'),
    ]);

    if (profileData) setProfiles(profileData);
    if (roleData) setUserRoles(roleData);
    if (flagData) setRiskFlags(flagData);
    if (agendaData) setAgendaTemplates(agendaData);
    if (circleData) setCircles(circleData);
    if (trackData) setTracks(trackData);
    if (assignmentData) setTrackAssignments(assignmentData);
    if (grantsData) setFeatureGrants(grantsData);

    // Fetch stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      { count: userCount },
      { count: checkInCount },
      { count: memberCount },
      { count: flagCount },
    ] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('check_ins').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
      supabase.from('circle_members').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('risk_flags').select('*', { count: 'exact', head: true }).eq('resolved', false),
    ]);

    setStats({
      totalUsers: userCount || 0,
      activeCheckIns: checkInCount || 0,
      activeCircleMembers: memberCount || 0,
      unresolvedFlags: flagCount || 0,
    });

    setLoading(false);
  };

  const getUserRole = (userId: string) => userRoles.find((r) => r.user_id === userId)?.role || 'user';

  const getUserHasGrant = (userId: string) => {
    const grant = featureGrants.find(g => g.user_id === userId);
    if (!grant) return false;
    if (grant.expires_at && new Date(grant.expires_at) < new Date()) return false;
    return true;
  };

  const handleGrantPremium = async (userId: string, note: string, expiresAt: string | null) => {
    try {
      await supabase.from('user_feature_grants').upsert({
        user_id: userId,
        granted_by: user!.id,
        grant_type: 'premium',
        note: note || null,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      }, { onConflict: 'user_id,grant_type' });
      await fetchData();
      toast({ title: 'Premium granted', description: 'User now has complimentary premium access.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleRevokePremium = async (userId: string) => {
    try {
      await supabase.from('user_feature_grants').delete().eq('user_id', userId).eq('grant_type', 'premium');
      await fetchData();
      toast({ title: 'Premium revoked', description: 'User premium access has been removed.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = 
      profile.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (profile.nickname?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const profileRole = getUserRole(profile.id);
    const matchesRole = roleFilter === 'all' || profileRole === roleFilter;
    return matchesSearch && matchesRole;
  });

  const roleCounts: RoleCounts = {
    all: profiles.length,
    user: profiles.filter(p => getUserRole(p.id) === 'user').length,
    moderator: profiles.filter(p => getUserRole(p.id) === 'moderator').length,
    therapist: profiles.filter(p => getUserRole(p.id) === 'therapist').length,
    enterprise_admin: profiles.filter(p => getUserRole(p.id) === 'enterprise_admin').length,
    partner: profiles.filter(p => getUserRole(p.id) === 'partner').length,
    admin: profiles.filter(p => getUserRole(p.id) === 'admin').length,
  };

  const moderators = profiles.filter(p => {
    const role = getUserRole(p.id);
    return role === 'moderator' || role === 'admin';
  });

  const getModeratorName = (userId: string | null) => {
    if (!userId) return 'No moderator assigned';
    const profile = profiles.find(p => p.id === userId);
    return profile?.nickname || profile?.email || 'Unknown';
  };

  const getTrackAssignments = (trackId: string) => trackAssignments.filter(a => a.track_id === trackId);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const { error } = await supabase.rpc('admin_set_user_role', {
        p_user_id: userId,
        p_role: newRole as any,
      });
      if (error) throw error;
      await fetchData();
      toast({ title: 'Role updated', description: `User role changed to ${newRole}.` });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleResolveFlag = async (flagId: string) => {
    try {
      await supabase.from('risk_flags').update({ resolved: true }).eq('id', flagId);
      await fetchData();
      toast({ title: 'Flag resolved', description: 'User access has been restored.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleAddStrike = async (userId: string, currentStrikes: number) => {
    try {
      await supabase.from('profiles').update({ strikes_count: currentStrikes + 1 }).eq('id', userId);
      await fetchData();
      toast({ title: 'Strike added', description: `User now has ${currentStrikes + 1} strike(s).` });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleAssignAgenda = async (circleId: string, agendaId: string | null) => {
    try {
      await supabase.from('circles').update({ agenda_template_id: agendaId === 'none' ? null : agendaId }).eq('id', circleId);
      await fetchData();
      toast({ title: 'Agenda assigned', description: 'Circle agenda has been updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleAssignModerator = async (circleId: string, moderatorId: string | null) => {
    try {
      await supabase.from('circles').update({ moderator_user_id: moderatorId === 'none' ? null : moderatorId }).eq('id', circleId);
      await fetchData();
      toast({ title: 'Moderator assigned', description: 'Circle moderator has been updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleAssignTrackModerator = async (trackId: string, moderatorId: string | null) => {
    try {
      if (moderatorId === 'none' || !moderatorId) {
        await supabase.from('moderator_track_assignments').delete().eq('track_id', trackId);
      } else {
        const existing = trackAssignments.find(a => a.track_id === trackId && a.moderator_user_id === moderatorId);
        if (existing) {
          toast({ title: 'Already assigned', description: 'This moderator is already assigned to this track.' });
          return;
        }
        const { error } = await supabase.from('moderator_track_assignments').insert({ track_id: trackId, moderator_user_id: moderatorId });
        if (error) throw error;
      }
      await fetchData();
      toast({ title: 'Track assignment updated', description: 'Moderator has been assigned to the track.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleRemoveTrackAssignment = async (assignmentId: string) => {
    try {
      const { error } = await supabase.from('moderator_track_assignments').delete().eq('id', assignmentId);
      if (error) throw error;
      await fetchData();
      toast({ title: 'Assignment removed', description: 'Moderator has been removed from the track.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    }
  };

  const handleDeleteAccount = async (userId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      
      const response = await supabase.functions.invoke('delete-user-account', {
        body: { userId },
      });
      
      if (response.error) throw new Error(response.error.message);
      if (response.data?.error) throw new Error(response.data.error);
      
      await fetchData();
      toast({ title: 'Account deleted', description: 'User account has been permanently deleted.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to delete account.', variant: 'destructive' });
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
      <AdminHeader loading={loading} onRefresh={fetchData} />

      <main className="flex-1 w-full px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto xl:max-w-7xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">Admin Console</h1>
            <p className="text-muted-foreground">Full platform management and oversight.</p>
          </div>

          <AdminStatsGrid stats={stats} />

          <Tabs defaultValue="analytics" className="space-y-4">
            <div className="overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 pb-2">
              <TabsList className="inline-flex w-max min-w-full sm:w-auto gap-0.5 sm:gap-1">
                <TabsTrigger value="analytics" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">Analytics</span>
                  <span className="sm:hidden">Stats</span>
                </TabsTrigger>
                <TabsTrigger value="funnel" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Funnel</TabsTrigger>
                <TabsTrigger value="insights" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <Shield className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  Insights
                </TabsTrigger>
                <TabsTrigger value="users" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Users</TabsTrigger>
                <TabsTrigger value="flags" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Risk Flags</span>
                  <span className="sm:hidden">Flags</span>
                </TabsTrigger>
                <TabsTrigger value="moderators" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Moderators</span>
                  <span className="sm:hidden">Mods</span>
                </TabsTrigger>
                <TabsTrigger value="agendas" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Agendas</TabsTrigger>
                <TabsTrigger value="circles" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Circles</TabsTrigger>
                <TabsTrigger value="tracks" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Tracks</TabsTrigger>
                <TabsTrigger value="applications" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">Applications</span>
                  <span className="sm:hidden">Apps</span>
                </TabsTrigger>
                <TabsTrigger value="verification" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Verification</span>
                  <span className="sm:hidden">Verify</span>
                </TabsTrigger>
                <TabsTrigger value="profilechanges" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Profile changes</span>
                  <span className="sm:hidden">Profile</span>
                </TabsTrigger>
                <TabsTrigger value="waitlist" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Waitlist</span>
                  <span className="sm:hidden">List</span>
                </TabsTrigger>
                <TabsTrigger value="earlyaccess" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Early Access</span>
                  <span className="sm:hidden">Early</span>
                </TabsTrigger>
                <TabsTrigger value="feedback" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">Feedback</span>
                  <span className="sm:hidden">FB</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="analytics"><AnalyticsDashboard /></TabsContent>
            <TabsContent value="funnel"><FunnelAnalyticsDashboard /></TabsContent>
            <TabsContent value="insights"><DemographicInsightsTab /></TabsContent>
            
            <TabsContent value="users" className="space-y-4">
              <UsersTab
                profiles={profiles}
                filteredProfiles={filteredProfiles}
                searchTerm={searchTerm}
                roleFilter={roleFilter}
                roleCounts={roleCounts}
                getUserRole={getUserRole}
                getUserHasGrant={getUserHasGrant}
                onSearchChange={setSearchTerm}
                onFilterChange={setRoleFilter}
                onRoleChange={handleRoleChange}
                onAddStrike={handleAddStrike}
                onDeleteAccount={handleDeleteAccount}
                onGrantPremium={handleGrantPremium}
                onRevokePremium={handleRevokePremium}
                onModerationChange={fetchData}

              />
            </TabsContent>
            <TabsContent value="flags" className="space-y-4">
              <RiskFlagsTab riskFlags={riskFlags} profiles={profiles} onResolveFlag={handleResolveFlag} />
            </TabsContent>
            <TabsContent value="moderators" className="space-y-4"><ModeratorAssignmentsTab /></TabsContent>
            <TabsContent value="agendas" className="space-y-4"><AgendasTab agendaTemplates={agendaTemplates} /></TabsContent>
            <TabsContent value="circles" className="space-y-4">
              <CirclesTab
                circles={circles}
                agendaTemplates={agendaTemplates}
                moderators={moderators}
                getModeratorName={getModeratorName}
                onAssignAgenda={handleAssignAgenda}
                onAssignModerator={handleAssignModerator}
              />
            </TabsContent>
            <TabsContent value="tracks" className="space-y-4">
              <TracksTab
                tracks={tracks}
                trackAssignments={trackAssignments}
                moderators={moderators}
                profiles={profiles}
                getTrackAssignments={getTrackAssignments}
                onAssignTrackModerator={handleAssignTrackModerator}
                onRemoveTrackAssignment={handleRemoveTrackAssignment}
              />
            </TabsContent>
            <TabsContent value="applications" className="space-y-4">
              <TherapistApplicationsTab />
            </TabsContent>
            <TabsContent value="verification" className="space-y-4">
              <VerificationRequestsTab />
            </TabsContent>
            <TabsContent value="profilechanges" className="space-y-4">
              <ProfileChangesTab />
            </TabsContent>
            <TabsContent value="waitlist" className="space-y-4">
              <CircleWaitlistTab />
            </TabsContent>
            <TabsContent value="earlyaccess" className="space-y-4">
              <EarlyAccessTab />
            </TabsContent>
            <TabsContent value="feedback" className="space-y-4">
              <FeedbackTab profiles={profiles} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
