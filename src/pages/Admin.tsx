import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BarChart3, UserCheck, MessageSquare, Shield, AlertTriangle, Flag, LifeBuoy } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MarketplaceTab } from '@/components/admin/MarketplaceTab';
import { PilotAccessTab } from '@/components/admin/PilotAccessTab';
import { AdminSectionGuide } from '@/components/admin/AdminSectionGuide';
import { IntakePipelineCard } from '@/components/admin/IntakePipelineCard';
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
  ClientErrorsTab,
  FeatureFlagsTab,
  SupportTicketsTab,
} from '@/components/admin';
import type { RiskFlagCountRow } from '@/components/admin/RiskFlagsTab';
import { EngagementSummaryCard } from '@/components/admin/EngagementSummaryCard';
import type { 
  Profile, 
  UserRole, 
  AgendaTemplate, 
  Circle, 
  Track, 
  TrackAssignment,
  AdminStats,
  RoleFilter,
  RoleCounts,
} from '@/components/admin';

export default function Admin() {
  const { t } = useTranslation('admin');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [featureGrants, setFeatureGrants] = useState<{ user_id: string; expires_at: string | null }[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlagCountRow[]>([]);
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
  const [searchParams, setSearchParams] = useSearchParams();
  // Support-ticket notifications deep-link to /admin?tab=supportTickets&ticket=<id>;
  // without reading these, the Tabs component always falls back to its
  // defaultValue and the notification's link goes nowhere useful.
  const activeTab = searchParams.get('tab') || 'analytics';
  const focusTicketId = searchParams.get('ticket');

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

  const fetchData = async () => {
    setLoading(true);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // All 12 queries are independent of each other (the stats counts don't
    // need the list data above them), so they run in one Promise.all rather
    // than two sequential batches — the stats cards no longer wait out an
    // extra round-trip behind the list queries before they can render.
    const [
      { data: profileData },
      { data: roleData },
      { data: flagData },
      { data: agendaData },
      { data: circleData },
      { data: trackData },
      { data: assignmentData },
      { data: grantsData },
      { count: userCount },
      { count: checkInCount },
      { count: memberCount },
      { count: flagCount },
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('user_roles').select('*'),
      // Counts only: no user ids, so admins never see who was flagged.
      supabase.from('risk_flags').select('created_at, reason').gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()).limit(5000),
      supabase.from('agenda_templates').select('id, agenda_title, objective, phase, topic_category').order('phase', { ascending: true }),
      supabase.from('circles').select('id, title, topic, agenda_template_id, moderator_user_id').order('title'),
      supabase.from('tracks').select('id, name, description').order('name'),
      supabase.from('moderator_track_assignments').select('id, track_id, moderator_user_id'),
      supabase.from('user_feature_grants').select('user_id, expires_at').eq('grant_type', 'premium'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('check_ins').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
      supabase.from('circle_members').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('risk_flags').select('*', { count: 'exact', head: true }).eq('resolved', false),
    ]);

    if (profileData) setProfiles(profileData);
    if (roleData) setUserRoles(roleData);
    if (flagData) setRiskFlags(flagData);
    if (agendaData) setAgendaTemplates(agendaData);
    if (circleData) setCircles(circleData);
    if (trackData) setTracks(trackData);
    if (assignmentData) setTrackAssignments(assignmentData);
    if (grantsData) setFeatureGrants(grantsData);

    setStats({
      totalUsers: userCount || 0,
      activeCheckIns: checkInCount || 0,
      activeCircleMembers: memberCount || 0,
      unresolvedFlags: flagCount || 0,
    });

    setLoading(false);
  };

  useEffect(() => {
    if (user && userRole === 'admin') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchData();
    }
  }, [user, userRole]);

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
      toast({ title: t('adminPage.toasts.premiumGrantedTitle'), description: t('adminPage.toasts.premiumGrantedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleRevokePremium = async (userId: string) => {
    try {
      await supabase.from('user_feature_grants').delete().eq('user_id', userId).eq('grant_type', 'premium');
      await fetchData();
      toast({ title: t('adminPage.toasts.premiumRevokedTitle'), description: t('adminPage.toasts.premiumRevokedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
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
    if (!userId) return t('adminPage.noModeratorAssigned');
    const profile = profiles.find(p => p.id === userId);
    return profile?.nickname || profile?.email || t('adminPage.unknown');
  };

  const getTrackAssignments = (trackId: string) => trackAssignments.filter(a => a.track_id === trackId);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      // Moving someone OFF the therapist role needs more than swapping
      // user_roles: they must also lose Find a Therapist visibility and
      // every client connection, or they stay reachable as a therapist
      // despite the role change. admin_demote_therapist() does the role
      // change plus that cleanup atomically; every other transition keeps
      // using the plain role-setter.
      const wasTherapist = getUserRole(userId) === 'therapist';
      const { error } = wasTherapist && newRole !== 'therapist'
        ? await supabase.rpc('admin_demote_therapist' as any, {
            _user_id: userId,
            _new_role: newRole,
          })
        : await supabase.rpc('admin_set_user_role', {
            p_user_id: userId,
            p_role: newRole as any,
          });
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.roleUpdatedTitle'), description: t('adminPage.toasts.roleUpdatedDesc', { role: newRole }) });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAddStrike = async (userId: string, currentStrikes: number) => {
    try {
      await supabase.from('profiles').update({ strikes_count: currentStrikes + 1 }).eq('id', userId);
      await fetchData();
      toast({ title: t('adminPage.toasts.strikeAddedTitle'), description: t('adminPage.toasts.strikeAddedDesc', { count: currentStrikes + 1 }) });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAssignAgenda = async (circleId: string, agendaId: string | null) => {
    try {
      await supabase.from('circles').update({ agenda_template_id: agendaId === 'none' ? null : agendaId }).eq('id', circleId);
      await fetchData();
      toast({ title: t('adminPage.toasts.agendaAssignedTitle'), description: t('adminPage.toasts.agendaAssignedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAssignModerator = async (circleId: string, moderatorId: string | null) => {
    try {
      await supabase.from('circles').update({ moderator_user_id: moderatorId === 'none' ? null : moderatorId }).eq('id', circleId);
      await fetchData();
      toast({ title: t('adminPage.toasts.moderatorAssignedTitle'), description: t('adminPage.toasts.moderatorAssignedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAssignTrackModerator = async (trackId: string, moderatorId: string | null) => {
    try {
      if (moderatorId === 'none' || !moderatorId) {
        await supabase.from('moderator_track_assignments').delete().eq('track_id', trackId);
      } else {
        const existing = trackAssignments.find(a => a.track_id === trackId && a.moderator_user_id === moderatorId);
        if (existing) {
          toast({ title: t('adminPage.toasts.alreadyAssignedTitle'), description: t('adminPage.toasts.alreadyAssignedDesc') });
          return;
        }
        const { error } = await supabase.from('moderator_track_assignments').insert({ track_id: trackId, moderator_user_id: moderatorId });
        if (error) throw error;
      }
      await fetchData();
      toast({ title: t('adminPage.toasts.trackAssignmentUpdatedTitle'), description: t('adminPage.toasts.trackAssignmentUpdatedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleRemoveTrackAssignment = async (assignmentId: string) => {
    try {
      const { error } = await supabase.from('moderator_track_assignments').delete().eq('id', assignmentId);
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.assignmentRemovedTitle'), description: t('adminPage.toasts.assignmentRemovedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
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
      toast({ title: t('adminPage.toasts.accountDeletedTitle'), description: t('adminPage.toasts.accountDeletedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.failedToDeleteAccount'), variant: 'destructive' });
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
            <h1 className="font-display font-light text-2xl text-foreground mb-1">{t('header.title')}</h1>
            <p className="text-muted-foreground">{t('adminPage.subtitle')}</p>
          </div>

          <AdminStatsGrid stats={stats} loading={loading && stats.totalUsers === 0} />
          <div className="mt-6"><EngagementSummaryCard /></div>
          <IntakePipelineCard />

          <Tabs
            value={activeTab}
            onValueChange={(value) => setSearchParams((prev) => {
              const next = new URLSearchParams(prev);
              next.set('tab', value);
              if (value !== 'supportTickets') next.delete('ticket');
              return next;
            })}
            className="space-y-4"
          >
            <div className="overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 pb-2">
              <TabsList className="inline-flex w-max min-w-full sm:w-auto gap-0.5 sm:gap-1">
                <TabsTrigger value="analytics" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">{t('analytics.title', 'Analytics')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.stats')}</span>
                </TabsTrigger>
                <TabsTrigger value="funnel" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">{t('adminPage.tabsShort.funnel')}</TabsTrigger>
                <TabsTrigger value="insights" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <Shield className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  {t('adminPage.tabsShort.insights')}
                </TabsTrigger>
                <TabsTrigger value="users" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">{t('tabs.users')}</TabsTrigger>
                <TabsTrigger value="flags" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">{t('tabs.riskFlags')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.flags')}</span>
                </TabsTrigger>
                <TabsTrigger value="moderators" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">{t('tabs.moderators')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.mods')}</span>
                </TabsTrigger>
                <TabsTrigger value="agendas" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">{t('tabs.agendas')}</TabsTrigger>
                <TabsTrigger value="circles" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">{t('tabs.circles')}</TabsTrigger>
                <TabsTrigger value="tracks" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">{t('tabs.tracks')}</TabsTrigger>
                <TabsTrigger value="applications" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.applications')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.apps')}</span>
                </TabsTrigger>
                <TabsTrigger value="pilot" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Pilot access</TabsTrigger>
                <TabsTrigger value="marketplace" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  Listings
                </TabsTrigger>
                <TabsTrigger value="verification" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">{t('tabs.verifications')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.verify')}</span>
                </TabsTrigger>
                <TabsTrigger value="profilechanges" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.profileChanges')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.profile')}</span>
                </TabsTrigger>
                <TabsTrigger value="waitlist" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.waitlist')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.list')}</span>
                </TabsTrigger>
                <TabsTrigger value="earlyaccess" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.earlyAccess')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.early')}</span>
                </TabsTrigger>
                <TabsTrigger value="feedback" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.feedback')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.fb')}</span>
                </TabsTrigger>
                <TabsTrigger value="errors" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.errors')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.err')}</span>
                </TabsTrigger>
                <TabsTrigger value="featureFlags" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <Flag className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.featureFlags')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.ff')}</span>
                </TabsTrigger>
                <TabsTrigger value="supportTickets" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <LifeBuoy className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">{t('adminPage.tabsShort.supportTickets')}</span>
                  <span className="sm:hidden">{t('adminPage.tabsShort.tickets')}</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <AdminSectionGuide guideKey={activeTab} />
            <TabsContent value="pilot"><PilotAccessTab /></TabsContent>
            <TabsContent value="analytics"><AnalyticsDashboard /></TabsContent>
            <TabsContent value="funnel"><FunnelAnalyticsDashboard /></TabsContent>
            <TabsContent value="insights"><DemographicInsightsTab /></TabsContent>
            <TabsContent value="errors"><ClientErrorsTab /></TabsContent>
            <TabsContent value="featureFlags"><FeatureFlagsTab /></TabsContent>
            <TabsContent value="supportTickets"><SupportTicketsTab profiles={profiles} focusTicketId={focusTicketId} /></TabsContent>
            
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
                loading={loading}
              />
            </TabsContent>
            <TabsContent value="flags" className="space-y-4">
              <RiskFlagsTab riskFlags={riskFlags} />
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
            <TabsContent value="marketplace" className="space-y-4">
              <MarketplaceTab />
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
