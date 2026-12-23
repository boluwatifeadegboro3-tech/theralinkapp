import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { useBackOverride } from '@/lib/backOverride';
import { AdminSideMenu, AdminGroupedList, NeedsYouCards, useAdminGroups, useNeedsYouCounts, ADMIN_SECTIONS, type AdminSection } from '@/components/admin/AdminConsoleNav';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MarketplaceTab } from '@/components/admin/MarketplaceTab';
import { PilotAccessTab } from '@/components/admin/PilotAccessTab';
import { AdminSectionGuide } from '@/components/admin/AdminSectionGuide';
import { IntakePipelineCard } from '@/components/admin/IntakePipelineCard';
import { FounderWeek } from '@/components/admin/FounderWeek';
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
  const rawTab = searchParams.get('tab');
  const activeTab: AdminSection = (ADMIN_SECTIONS as string[]).includes(rawTab ?? '') ? (rawTab as AdminSection) : 'today';
  const groups = useAdminGroups();
  const [refreshKey, setRefreshKey] = useState(0);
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

  const needsYou = useNeedsYouCounts(stats.unresolvedFlags, refreshKey);
  const refreshAll = () => { setRefreshKey((k) => k + 1); void fetchData(); };
  const selectSection = (value: AdminSection) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === 'today') next.delete('tab'); else next.set('tab', value);
      if (value !== 'supportTickets') next.delete('ticket');
      return next;
    });
    window.scrollTo({ top: 0 });
  };
  // Back from a section returns to Today first, then leaves the console.
  useBackOverride(activeTab !== 'today' ? () => selectSection('today') : null);

  const getUserRole = (userId: string) => userRoles.find((r) => r.user_id === userId)?.role || 'user';

  const getUserHasGrant = (userId: string) => {
    const grant = featureGrants.find(g => g.user_id === userId);
    if (!grant) return false;
    if (grant.expires_at && new Date(grant.expires_at) < new Date()) return false;
    return true;
  };

  const handleGrantPremium = async (userId: string, note: string, expiresAt: string | null) => {
    try {
      const { error } = await supabase.from('user_feature_grants').upsert({
        user_id: userId,
        granted_by: user!.id,
        grant_type: 'premium',
        note: note || null,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      }, { onConflict: 'user_id,grant_type' });
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.premiumGrantedTitle'), description: t('adminPage.toasts.premiumGrantedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleRevokePremium = async (userId: string) => {
    try {
      const { error } = await supabase.from('user_feature_grants').delete().eq('user_id', userId).eq('grant_type', 'premium');
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.premiumRevokedTitle'), description: t('adminPage.toasts.premiumRevokedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = 
      (profile.email ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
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
      const { error } = await supabase.from('profiles').update({ strikes_count: currentStrikes + 1 }).eq('id', userId);
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.strikeAddedTitle'), description: t('adminPage.toasts.strikeAddedDesc', { count: currentStrikes + 1 }) });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAssignAgenda = async (circleId: string, agendaId: string | null) => {
    try {
      const { error } = await supabase.from('circles').update({ agenda_template_id: agendaId === 'none' ? null : agendaId }).eq('id', circleId);
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.agendaAssignedTitle'), description: t('adminPage.toasts.agendaAssignedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAssignModerator = async (circleId: string, moderatorId: string | null) => {
    try {
      const { error } = await supabase.from('circles').update({ moderator_user_id: moderatorId === 'none' ? null : moderatorId }).eq('id', circleId);
      if (error) throw error;
      await fetchData();
      toast({ title: t('adminPage.toasts.moderatorAssignedTitle'), description: t('adminPage.toasts.moderatorAssignedDesc') });
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
    }
  };

  const handleAssignTrackModerator = async (trackId: string, moderatorId: string | null) => {
    try {
      if (moderatorId === 'none' || !moderatorId) {
        const { error } = await supabase.from('moderator_track_assignments').delete().eq('track_id', trackId);
        if (error) throw error;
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

  const sectionContent: Record<AdminSection, React.ReactNode> = {
    today: null,
    pilot: <PilotAccessTab />,
    analytics: <AnalyticsDashboard />,
    funnel: <FunnelAnalyticsDashboard />,
    insights: <DemographicInsightsTab />,
    errors: <ClientErrorsTab />,
    featureFlags: <FeatureFlagsTab />,
    supportTickets: <SupportTicketsTab profiles={profiles} focusTicketId={focusTicketId} />,
    users: (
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
    ),
    flags: <RiskFlagsTab riskFlags={riskFlags} />,
    moderators: <ModeratorAssignmentsTab />,
    agendas: <AgendasTab agendaTemplates={agendaTemplates} />,
    circles: (
      <CirclesTab
        circles={circles}
        agendaTemplates={agendaTemplates}
        moderators={moderators}
        getModeratorName={getModeratorName}
        onAssignAgenda={handleAssignAgenda}
        onAssignModerator={handleAssignModerator}
      />
    ),
    tracks: (
      <TracksTab
        tracks={tracks}
        trackAssignments={trackAssignments}
        moderators={moderators}
        profiles={profiles}
        getTrackAssignments={getTrackAssignments}
        onAssignTrackModerator={handleAssignTrackModerator}
        onRemoveTrackAssignment={handleRemoveTrackAssignment}
      />
    ),
    applications: <TherapistApplicationsTab />,
    marketplace: <MarketplaceTab />,
    verification: <VerificationRequestsTab />,
    profilechanges: <ProfileChangesTab />,
    waitlist: <CircleWaitlistTab />,
    earlyaccess: <EarlyAccessTab />,
    feedback: <FeedbackTab profiles={profiles} />,
  };
  const sectionLabel = groups.flatMap((g) => g.items).find((i) => i.key === activeTab)?.label ?? '';
  const fold = 'group rounded-[20px] border border-border/70 bg-card';
  const foldSummary = 'flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AdminHeader loading={loading} onRefresh={refreshAll} />

      <main className="flex-1 w-full px-4 py-6 pb-24 md:py-8 md:pb-8">
        <div className="mx-auto max-w-6xl md:flex md:gap-8">
          <aside className="hidden w-56 shrink-0 md:block">
            <AdminSideMenu active={activeTab} counts={needsYou} onSelect={selectSection} />
          </aside>

          <div className="min-w-0 flex-1">
            {activeTab === 'today' ? (
              <div className="space-y-7">
                <h1 className="font-display text-[28px] font-light text-foreground">{t('adminConsole.todayTitle', 'Today')}</h1>
                <section aria-labelledby="admin-needs">
                  <h2 id="admin-needs" className="mb-2 px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t('adminConsole.needsYou', 'Needs you')}</h2>
                  <NeedsYouCards counts={needsYou} onSelect={selectSection} />
                </section>
                <FounderWeek refreshKey={refreshKey} />
                <div className="space-y-2.5">
                  <details className={fold}>
                    <summary className={foldSummary}>
                      {t('adminConsole.allTime', 'All-time totals')}
                      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="px-3 pb-3"><AdminStatsGrid stats={stats} loading={loading && stats.totalUsers === 0} /></div>
                  </details>
                  <details className={fold}>
                    <summary className={foldSummary}>
                      {t('adminConsole.comingBack', 'Are people coming back?')}
                      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="px-2 pb-3"><EngagementSummaryCard /></div>
                  </details>
                  <details className={fold}>
                    <summary className={foldSummary}>
                      {t('adminConsole.intake', 'Client intake pipeline')}
                      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="px-2 pb-3"><IntakePipelineCard /></div>
                  </details>
                </div>
                <div className="md:hidden">
                  <AdminGroupedList counts={needsYou} onSelect={selectSection} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h1 className="font-display text-[26px] font-light text-foreground">{sectionLabel}</h1>
                <AdminSectionGuide guideKey={activeTab} />
                {sectionContent[activeTab]}
              </div>
            )}
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
