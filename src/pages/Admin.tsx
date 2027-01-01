import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { useBackOverride } from '@/lib/backOverride';
import { AdminBottomBar, AdminMore, AdminSideMenu, NeedsYouList, useAdminGroups, useAdminMain, useNeedsYou, ADMIN_SECTIONS, type AdminSection } from '@/components/admin/AdminConsoleNav';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MarketplaceTab } from '@/components/admin/MarketplaceTab';
import { PilotAccessTab } from '@/components/admin/PilotAccessTab';
import { PausePartsCard } from '@/components/admin/PausePartsCard';
import { IntakePipelineCard } from '@/components/admin/IntakePipelineCard';
import { FounderWeek } from '@/components/admin/FounderWeek';
import { 
  AnalyticsDashboard, 
  FunnelAnalyticsDashboard, 
  DemographicInsightsTab,
  ModeratorAssignmentsTab, 
  ProfileChangesTab,
  TherapistApplicationsTab,
  AdminHeader,
  PeopleTab,
  PersonPage,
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
} from '@/components/admin';

export default function Admin() {
  const { t } = useTranslation('admin');
  const say = useSay();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[] | null>(null);
  const [rolesFailed, setRolesFailed] = useState(false);
  const [featureGrants, setFeatureGrants] = useState<{ user_id: string; expires_at: string | null }[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlagCountRow[]>([]);
  const [agendaTemplates, setAgendaTemplates] = useState<AgendaTemplate[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [trackAssignments, setTrackAssignments] = useState<TrackAssignment[]>([]);
  const [loading, setLoading] = useState(false);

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
  const main = useAdminMain();
  const [refreshKey, setRefreshKey] = useState(0);
  const ticketId = activeTab === 'supportTickets' ? searchParams.get('ticket') : null;
  const applicationId = activeTab === 'applications' ? searchParams.get('application') : null;
  const personId = activeTab === 'users' ? searchParams.get('person') : null;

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

    // Independent of each other, so they run together.
    const [
      { data: profileData },
      { data: roleData, error: roleError },
      { data: flagData },
      { data: agendaData },
      { data: circleData },
      { data: trackData },
      { data: assignmentData },
      { data: grantsData },
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100),
      // Everyone else is a client, so only the other roles are read.
      supabase.from('user_roles').select('user_id, role').neq('role', 'user'),
      // Counts only: no user ids, so admins never see who was flagged.
      supabase.from('risk_flags').select('created_at, reason').gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()).limit(5000),
      supabase.from('agenda_templates').select('id, agenda_title, objective, phase, topic_category').order('phase', { ascending: true }),
      supabase.from('circles').select('id, title, topic, agenda_template_id, moderator_user_id').order('title'),
      supabase.from('tracks').select('id, name, description').order('name'),
      supabase.from('moderator_track_assignments').select('id, track_id, moderator_user_id'),
      supabase.from('user_feature_grants').select('user_id, expires_at').eq('grant_type', 'premium'),
    ]);

    if (profileData) setProfiles(profileData);
    setRolesFailed(!!roleError);
    if (roleData) setUserRoles(roleData);
    if (flagData) setRiskFlags(flagData);
    if (agendaData) setAgendaTemplates(agendaData);
    if (circleData) setCircles(circleData);
    if (trackData) setTracks(trackData);
    if (assignmentData) setTrackAssignments(assignmentData);
    if (grantsData) setFeatureGrants(grantsData);

    setLoading(false);
  };

  useEffect(() => {
    if (user && userRole === 'admin') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchData();
    }
  }, [user, userRole]);

  const needsYou = useNeedsYou(refreshKey);
  const recount = () => setRefreshKey((k) => k + 1);
  const refreshAll = () => { setRefreshKey((k) => k + 1); void fetchData(); };
  const selectSection = (value: AdminSection) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === 'today') next.delete('tab'); else next.set('tab', value);
      if (value !== 'supportTickets') next.delete('ticket');
      next.delete('person');
      next.delete('application');
      next.delete('view');
      next.delete('search');
      return next;
    });
    window.scrollTo({ top: 0 });
  };
  /** One person, application or ticket on its own page, kept in the address. */
  const openOne = (what: 'person' | 'application' | 'ticket') => (id: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) next.set(what, id); else next.delete(what);
      return next;
    });
    window.scrollTo({ top: 0 });
  };
  const openPerson = openOne('person');
  const openApplication = openOne('application');
  const openTicket = openOne('ticket');
  const searchPeople = () => {
    setSearchParams({ tab: 'users', search: '1' });
    window.scrollTo({ top: 0 });
  };
  // One step back at a time: person, section, More (phones), Today.
  const underMore = !main.some((i) => i.key === activeTab);
  useBackOverride(
    personId ? () => openPerson(null)
      : applicationId ? () => openApplication(null)
      : ticketId ? () => openTicket(null)
      : activeTab === 'today' ? null
      : () => selectSection(underMore && window.innerWidth < 768 ? 'more' : 'today'),
  );

  const getUserRole = (userId: string) => (userRoles ?? []).find((r) => r.user_id === userId)?.role || 'user';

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
      toast({ title: say('Warning given'), description: say('So far: {{number}}', { number: currentStrikes + 1 }) });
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

  const handleDeleteAccount = async (userId: string): Promise<boolean> => {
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
      return true;
    } catch (error: any) {
      toast({ title: t('adminPage.toasts.errorTitle'), description: error.message || t('adminPage.toasts.failedToDeleteAccount'), variant: 'destructive' });
      return false;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  const applicationsSection = (
    <TherapistApplicationsTab
      view={activeTab === 'verification' ? 'licences' : searchParams.get('view') === 'decided' ? 'decided' : 'waiting'}
      onView={(view) => setSearchParams(view === 'licences' ? { tab: 'verification' } : view === 'decided' ? { tab: 'applications', view } : { tab: 'applications' })}
      openId={applicationId}
      onOpen={openApplication}
      onChanged={recount}
    />
  );

  const sectionContent: Record<AdminSection, React.ReactNode> = {
    today: null,
    more: <AdminMore counts={needsYou.counts} onSelect={selectSection} />,
    pilot: <PilotAccessTab />,
    analytics: <AnalyticsDashboard><EngagementSummaryCard /><IntakePipelineCard /></AnalyticsDashboard>,
    funnel: <FunnelAnalyticsDashboard />,
    insights: <DemographicInsightsTab />,
    errors: <ClientErrorsTab />,
    featureFlags: <div className="space-y-6"><PausePartsCard /><FeatureFlagsTab /></div>,
    supportTickets: <SupportTicketsTab openId={ticketId} onOpen={openTicket} onChanged={recount} />,
    users: (
      <PeopleTab
        roles={userRoles}
        rolesFailed={rolesFailed}
        onRetryRoles={refreshAll}
        roleOf={getUserRole}
        refreshKey={refreshKey}
        onOpen={openPerson}
        autoFocusSearch={searchParams.has('search')}
      />
    ),
    flags: <RiskFlagsTab riskFlags={riskFlags} />,
    moderators: <ModeratorAssignmentsTab />,
    agendas: <AgendasTab agendaTemplates={agendaTemplates} />,
    circles: (
      <div className="space-y-6">
      <CirclesTab
        circles={circles}
        agendaTemplates={agendaTemplates}
        moderators={moderators}
        getModeratorName={getModeratorName}
        onAssignAgenda={handleAssignAgenda}
        onAssignModerator={handleAssignModerator}
      />
      <CircleWaitlistTab />
      </div>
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
    applications: applicationsSection,
    marketplace: <MarketplaceTab />,
    verification: applicationsSection,
    profilechanges: <ProfileChangesTab />,
    waitlist: <CircleWaitlistTab />,
    earlyaccess: <EarlyAccessTab />,
    feedback: <FeedbackTab profiles={profiles} />,
  };
  const sectionLabel = [...main, ...groups.flatMap((g) => g.items)].find((i) => i.key === (activeTab === 'verification' ? 'applications' : activeTab))?.label ?? '';
  const reading: AdminSection[] = ['users', 'more', 'applications', 'verification', 'supportTickets', 'funnel', 'analytics'];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AdminHeader loading={loading} onRefresh={refreshAll} atHome={activeTab === 'today'} onSearch={searchPeople} />

      <main className="w-full flex-1 px-5 pb-32 pt-4 md:pb-16 md:pt-6">
        <div className="mx-auto max-w-6xl md:flex md:gap-12">
          <aside className="hidden w-60 shrink-0 md:block">
            <AdminSideMenu active={activeTab} counts={needsYou.counts} onSelect={selectSection} />
          </aside>

          <div className="min-w-0 flex-1">
            {personId ? (
              <div className="mx-auto max-w-2xl">
                <PersonPage
                  key={personId}
                  personId={personId}
                  role={getUserRole(personId)}
                  hasGrant={getUserHasGrant(personId)}
                  refreshKey={refreshKey}
                  onRoleChange={async (id, role) => { await handleRoleChange(id, role); setRefreshKey((k) => k + 1); }}
                  onAddStrike={async (id, n) => { await handleAddStrike(id, n); setRefreshKey((k) => k + 1); }}
                  onDeleteAccount={handleDeleteAccount}
                  onGrantPremium={handleGrantPremium}
                  onRevokePremium={handleRevokePremium}
                  onChanged={refreshAll}
                  onGone={() => { setRefreshKey((k) => k + 1); openPerson(null); }}
                />
              </div>
            ) : activeTab === 'today' ? (
              <div className="mx-auto max-w-2xl space-y-9">
                <NeedsYouList needs={needsYou} onSelect={selectSection} />
                <FounderWeek refreshKey={refreshKey} />
              </div>
            ) : (
              <div className={`space-y-6 ${reading.includes(activeTab) ? 'mx-auto max-w-2xl' : ''}`}>
                {!applicationId && !ticketId && <h1 className="font-display text-[34px] font-normal leading-tight text-foreground">{sectionLabel}</h1>}
                {sectionContent[activeTab]}
              </div>
            )}
          </div>
        </div>
      </main>

      <AdminBottomBar active={activeTab} onSelect={selectSection} />
    </div>
  );
}
