import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { SplashScreen } from '@/components/SplashScreen';
import { channelId } from '@/lib/realtime';
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams, useNavigationType, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { startOfWeek, endOfWeek } from 'date-fns';
import { computeEngagement } from '@/components/therapist/engagementUtils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { markDashboardPainted } from '@/lib/tourEvents';
import { pageTransition } from '@/lib/motion';
import { shouldResetConsoleEntry } from '@/lib/consoleEntry';
import { getDepth } from '@/lib/navStack';
import { ExampleClientDialog } from '@/components/therapist/ExampleClientDialog';

import {
  TherapistLayout,
  SubscriptionStatusBanner,
  AddClientDialog,
  CreateAssignmentDialog,
  ClientsTab,
  CaseloadHealth,
  TherapistTaskManager,
  TherapistWorkspace,
  TherapistAdminView,
  TherapistUpgradeModal,
  ClientDetailSheet,
} from '@/components/therapist';
import { HomeView } from '@/components/therapist/dashboard';
import { TherapistSettingsView } from '@/components/therapist/TherapistSettingsView';
import { TherapistProfileView } from '@/components/therapist/TherapistProfileView';
import { TherapistRequestsView } from '@/components/therapist/TherapistRequestsView';
import { TherapistSessionsView } from '@/components/therapist/TherapistSessionsView';
import { TherapistMessagesView } from '@/components/therapist/TherapistMessagesView';
import { FirstClientGuide } from '@/components/therapist/FirstClientGuide';
import { TherapistEmptyState } from '@/components/therapist/TherapistEmptyState';
import { TherapistNotificationsView } from '@/components/therapist/TherapistNotificationsView';
import { TherapistAnalyticsView } from '@/components/therapist/TherapistAnalyticsView';
import { TherapistInsightsHub } from '@/components/therapist/TherapistInsightsHub';
import { TherapistInsightsView } from '@/components/therapist/TherapistInsightsView';

import type { Client, Assignment, Track, Skill } from '@/components/therapist';
import type { TherapistView } from '@/components/therapist/TherapistSidebar';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { PageContainer } from '@/components/layout/PageContainer';
import { RequiredProfileQuestions } from '@/components/therapist/RequiredProfileQuestions';
import { TherapistSavedView } from '@/components/therapist/TherapistSavedView';
import { ChatDrawer, ScheduleVideoModal } from '@/components/communication';
import { shareWithClients, type ShareWithClientInput } from '@/lib/shareWithClient';
import { Button } from '@/components/ui/button';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useWelcomeOnce } from '@/hooks/useWelcomeOnce';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { loadAllClientPrivateDetails, withPrivateDetails } from '@/lib/clientPrivateDetails';
import { useSay } from '@/i18n/plain';
import { waitingByConversation, type InboxRow } from '@/lib/inboxOrder';
import { overdueSince } from '@/lib/needsYou';

const CONSOLE_VIEWS: TherapistView[] = ['dashboard', 'clients', 'tasks', 'requests', 'sessions', 'messages', 'workspace', 'saved', 'insights', 'notifications', 'analytics', 'admin', 'settings', 'profile'];

// Row shapes returned by the batched get_client_*_for_therapist_batch RPCs
// (not yet in the generated Supabase types — these functions are new).
interface BatchProfileRow {
  id: string;
  nickname: string | null;
}
interface BatchCheckInRow {
  client_id: string;
  id: string;
  mood_int: number;
  stress_int: number | null;
  sleep_quality_int: number | null;
  energy_level_int: number | null;
  feeling_tags: string[] | null;
  reflection_text: string | null;
  created_at: string;
}
interface BatchRiskFlagRow {
  client_id: string;
  id: string;
  reason: string | null;
  resolved: boolean;
  created_at: string;
}
interface BatchAssignmentRow {
  client_id: string;
  id: string;
  status: string;
  due_date: string | null;
}

export default function Therapist() {
  const say = useSay();
  usePageMeta(PAGE_META.therapistConsole);
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { t } = useTranslation('therapist');
  const reduceMotion = useReducedMotion();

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
  const [pendingInvitations, setPendingInvitations] = useState<Array<{
    id: string;
    invited_email: string;
    status: string;
    expires_at: string;
    created_at: string;
    message: string | null;
    token?: string | null;
  }>>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const decidingWelcome = useWelcomeOnce();
  // Clients are listed, but something about them (perhaps a safety flag) is missing.
  const [detailsMissing, setDetailsMissing] = useState(false);
  const [sessionsThisWeek, setSessionsThisWeek] = useState(0);
  const [noShowRate, setNoShowRate] = useState<number | null>(null);

  // Dialog states
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignDefaultClientIds, setAssignDefaultClientIds] = useState<string[]>([]);

  const [assigning, setAssigning] = useState(false);
  const [exampleClientOpen, setExampleClientOpen] = useState(false);

  // Session prep state
  const [prepClientId, setPrepClientId] = useState<string | null>(null);
  const [workspaceClientId, setWorkspaceClientId] = useState<string | null>(null);
  const [workspaceInitialTab, setWorkspaceInitialTab] = useState<'clinical' | 'plan' | 'messages' | 'prep' | 'brief' | 'activity' | 'shared' | 'topics' | 'payments' | 'safety' | null>(null);
  // One-shot filter to land Clients on (e.g. CaseloadHealth's disengaged
  // bucket on Insights), consumed by ClientsTab the same way workspaceInitialTab is.
  const [clientsInitialClientId, setClientsInitialClientId] = useState<string | null>(null);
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
        // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing state from the URL's `chat` param, paired with the navigate() below that strips it; not computable during render
        setChatClient({ therapistClientId: chatId, name: client.profile.nickname || t('console.defaultClientFallback') });
        setChatOpen(true);
      }
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('chat');
      navigate(`/therapist${newParams.toString() ? `?${newParams.toString()}` : ''}`, { replace: true });
    }
  }, [searchParams, clients, navigate, t]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const clientParam = searchParams.get('client');
    if (tabParam === 'sessionPrep') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing state from the URL's `tab`/`client` params, paired with the navigate() below that strips them; not computable during render
      setActiveView('workspace');
      setWorkspaceInitialTab('brief');
      if (clientParam) {
        setWorkspaceClientId(clientParam);
        // eslint-disable-next-line react-hooks/immutability -- handleSessionPrepClientSelect is declared later in this file (useCallback at the bottom of a ~900-line component); moving a 250-line, deeply cross-referenced function block is riskier than this call, which only ever runs after mount in the effect body, by which point it's assigned
        handleSessionPrepClientSelect(clientParam);
      }
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tab');
      // Keep the place in the address so a reload or a return from a preview restores it.
      newParams.set('view', 'workspace');
      if (clientParam) newParams.set('wtab', 'brief'); else newParams.delete('client');
      navigate(`/therapist?${newParams.toString()}${window.location.hash}`, { replace: true });
    } else if (tabParam && CONSOLE_VIEWS.includes(tabParam as TherapistView)) {
      setActiveView(tabParam as TherapistView);
      if (tabParam === 'workspace' && clientParam) setWorkspaceClientId(clientParam);
      const wtab = searchParams.get('wtab');
      if (tabParam === 'workspace' && (wtab === 'prep' || wtab === 'brief' || wtab === 'clinical' || wtab === 'plan' || wtab === 'messages' || wtab === 'shared' || wtab === 'topics' || wtab === 'payments' || wtab === 'safety')) setWorkspaceInitialTab(wtab);
      if (tabParam === 'clients' && clientParam) setClientsInitialClientId(clientParam);
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tab');
      if (tabParam === 'workspace') {
        // Keep the workspace's client and section in the address so a reload restores them.
        newParams.set('view', 'workspace');
      } else {
        newParams.delete('client');
        newParams.delete('wtab');
      }
      navigate(`/therapist${newParams.toString() ? `?${newParams.toString()}` : ''}${window.location.hash}`, { replace: true });
    }
  }, [searchParams, navigate]);

  // Keeps the console's active section reflected in the URL via `view=`
  // (distinct from the one-shot `tab` deep-link param above, which is
  // consumed and stripped) so switching sections through the sidebar/
  // bottom nav creates real browser history entries. Without this, every
  // click inside the console was invisible to history — a single "back"
  // press from anywhere inside it exited straight past all of them to
  // whatever page preceded the console (almost always the client
  // dashboard), since no section switch ever actually navigated.
  const navigationType = useNavigationType();
  // Entering the console always opens its dashboard. A fresh page load or
  // app reopen that still carries a plain `view=` from the last visit is
  // not a deep link, so it is dropped once; links that name a client,
  // section, tab or chat keep their destination.
  const dropEntryView = useRef(
    shouldResetConsoleEntry(navigationType, searchParams, getDepth()),
  );
  useEffect(() => {
    if (dropEntryView.current) navigate(`/therapist${window.location.hash}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot on console entry
  }, []);
  useEffect(() => {
    const viewParam = searchParams.get('view');
    if (dropEntryView.current) {
      if (viewParam) return; // still the stale entry address; the dashboard stays
      dropEntryView.current = false;
    }
    if (viewParam && CONSOLE_VIEWS.includes(viewParam as TherapistView)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing active section from the URL's `view` param / browser navigation type, not computable during render
      setActiveView(viewParam as TherapistView);
    } else if (navigationType === 'POP' && !searchParams.has('tab') && !searchParams.has('chat')) {
      // A fresh load of a `tab`/`chat` deep link (email, push, new tab) also
      // reports POP; the effects above own those, so don't reset them here.
      // Landed back on a bare /therapist entry via back/forward - that's
      // the console's own home, not an exit, so show its dashboard rather
      // than whatever section happened to be active before the pop.
      setActiveView('dashboard');
    } else if (!viewParam && navigationType === 'REPLACE' && !searchParams.has('tab') && !searchParams.has('chat')) {
      // The workspace always carries `view=workspace`; a bare address while it
      // is showing means Back left it with no earlier screen (opened by a link).
      setActiveView((current) => (current === 'workspace' ? 'dashboard' : current));
    }
  }, [searchParams, navigationType]);

  // The menus only ask for a new address, and the section follows once it has
  // really changed. A page with unsaved words can then hold the move and ask.
  const location = useLocation();
  useEffect(() => {
    const asked = (location.state as { consoleView?: TherapistView } | null)?.consoleView;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the section follows the address, which a page with unsaved words may hold back
    if (navigationType === 'PUSH' && asked) setActiveView(asked);
  }, [location, navigationType]);

  const goToView = useCallback((view: TherapistView) => {
    if (activeView === view) return;
    navigate(`/therapist${view === 'dashboard' ? '' : `?view=${view}`}`, { state: { consoleView: view } });
  }, [navigate, activeView]);

  // Jumps straight to a named section inside the Profile view (e.g.
  // "Manage availability" from Sessions or Settings) instead of landing at
  // the top of Profile and leaving the therapist to hunt for it. Always
  // navigates, even when already on 'profile', so the URL's `section` param
  // changes and TherapistProfileView's effect re-fires to open and scroll
  // to it again.
  const goToProfileSection = useCallback((section: string) => {
    navigate(`/therapist?view=profile&section=${section}`, { state: { consoleView: 'profile' } });
  }, [navigate]);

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
  }, [searchParams, toast, navigate, checkSubscription, t]);

  // Auth + approval + onboarding gating is handled by TherapistRouteGate
  // (the route wrapper). Duplicating it here caused a second navigation
  // after the console mounted, which made "Open your console" feel like it
  // needed multiple taps. The gate now runs exactly once.

  // Examples are explicit, isolated teaching material, never seeded into the real roster.

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- same root cause as the fetchData reference above: referenced before its declaration elsewhere in this file, which the compiler can't trace through
  const fetchData = useCallback(async () => {
    if (!user) return;
    if (!hasLoaded) setLoading(true);

    try {
    const weekStart = startOfWeek(new Date());
    const weekEnd = endOfWeek(new Date());
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // These five don't depend on each other — run them together instead of
    // one after another (was a strictly sequential waterfall on every load).
    const [
      { data: clientRows, error: clientsError },
      privateDetails,
      { data: invitesData },
      { data: assignmentsData },
      { data: tracksData },
      { data: skillsData },
      { count: sessionCount },
      { count: noShowCount },
      { count: completedCount },
    ] = await Promise.all([
      supabase
        .from('therapist_clients')
        .select('id, client_user_id, external_client_id, status, connected_at, invited_at, settings, is_locked_by_billing, is_demo')
        .eq('therapist_user_id', user.id)
        .order('connected_at', { ascending: false, nullsFirst: false }),
      loadAllClientPrivateDetails(),
      supabase
        .from('client_invitations')
        .select('id, invited_email, status, expires_at, created_at, message, token')
        .eq('therapist_user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('therapist_assignments')
        .select('*')
        .eq('therapist_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase.from('tracks').select('id, name, description').order('name'),
      supabase.from('skill_library').select('id, name, category').eq('is_active', true).order('name'),
      supabase
        .from('therapist_client_video_sessions' as any)
        .select('id', { count: 'exact', head: true })
        .eq('status', 'scheduled')
        .gte('scheduled_for', weekStart.toISOString())
        .lte('scheduled_for', weekEnd.toISOString()),
      supabase
        .from('therapist_client_video_sessions' as any)
        .select('id', { count: 'exact', head: true })
        .eq('status', 'no_show')
        .gte('scheduled_for', thirtyDaysAgo.toISOString()),
      supabase
        .from('therapist_client_video_sessions' as any)
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')
        .gte('scheduled_for', thirtyDaysAgo.toISOString()),
    ]);

    // A failed read must not tell a therapist with clients to add their first one.
    if (clientsError) throw clientsError;
    const clientsData = clientRows?.map((c) => ({
      ...c,
      settings: withPrivateDetails(c.settings, privateDetails.byConnection.get(c.id)) as typeof c.settings,
    }));
    setLoadFailed(false);

    setPendingInvitations(invitesData ?? []);
    setSessionsThisWeek(sessionCount ?? 0);
    const resolvedCount = (noShowCount ?? 0) + (completedCount ?? 0);
    setNoShowRate(resolvedCount > 0 ? Math.round(((noShowCount ?? 0) / resolvedCount) * 100) : null);
    if (tracksData) setTracks(tracksData);
    if (skillsData) setSkills(skillsData);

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

      // Batched instead of one RPC round trip per client (was ~4 calls ×
      // client count on every load and every realtime refresh).
      const allLookupIds = clientsData.map((c) =>
        (!!c.external_client_id && !c.client_user_id) ? c.external_client_id! : c.client_user_id!,
      );
      const activeNonExternalUserIds = clientsData
        .filter((c) => c.status === 'active' && !(!!c.external_client_id && !c.client_user_id))
        .map((c) => c.client_user_id!)
        .filter(Boolean);

      const [profilesResult, checkInsResult, flagsResult, assignmentsResult, inboxResult, bookedResult] = await Promise.all([
        supabase.rpc('get_client_profiles_for_therapist_batch' as never, {
          p_therapist_id: user.id,
          p_client_ids: allLookupIds,
        } as never) as unknown as Promise<{ data: BatchProfileRow[] | null }>,
        activeNonExternalUserIds.length > 0
          ? (supabase.rpc('get_client_checkins_for_therapist_batch' as never, {
              p_therapist_id: user.id,
              p_client_ids: activeNonExternalUserIds,
              p_limit: 7,
            } as never) as unknown as Promise<{ data: BatchCheckInRow[] | null }>)
          : Promise.resolve({ data: [] as BatchCheckInRow[] }),
        activeNonExternalUserIds.length > 0
          ? (supabase.rpc('get_client_risk_flags_for_therapist_batch' as never, {
              p_therapist_id: user.id,
              p_client_ids: activeNonExternalUserIds,
            } as never) as unknown as Promise<{ data: BatchRiskFlagRow[] | null }>)
          : Promise.resolve({ data: [] as BatchRiskFlagRow[] }),
        activeNonExternalUserIds.length > 0
          ? supabase
              .from('therapist_assignments')
              .select('id, status, client_id, due_date')
              .eq('therapist_id', user.id)
              .in('client_id', activeNonExternalUserIds)
          : Promise.resolve({ data: [] as BatchAssignmentRow[] }),
        activeClientIds.length > 0
          ? supabase
              .from('therapist_client_messages')
              .select('therapist_client_id, content, created_at, sender_id')
              .in('therapist_client_id', activeClientIds)
              .order('created_at', { ascending: false })
              .limit(500)
          : Promise.resolve({ data: [] as InboxRow[] }),
        activeClientIds.length > 0
          ? supabase
              .from('therapist_client_video_sessions')
              .select('therapist_client_id, scheduled_for, duration_minutes')
              .in('therapist_client_id', activeClientIds)
              .eq('status', 'scheduled')
              // A session still counts as next until it ends.
              .gte('scheduled_for', new Date(Date.now() - 4 * 3600e3).toISOString())
              .order('scheduled_for')
          : Promise.resolve({ data: [] as { therapist_client_id: string; scheduled_for: string; duration_minutes: number }[] }),
      ]);
      const waiting = waitingByConversation((inboxResult.data ?? []) as InboxRow[], user.id);
      const sessionsUnread = !!(bookedResult as { error?: unknown }).error;
      const nextSessionFor = (connectionId: string) => sessionsUnread ? undefined : (bookedResult.data ?? []).find((s) =>
        s.therapist_client_id === connectionId && new Date(s.scheduled_for).getTime() + (s.duration_minutes ?? 50) * 60_000 > Date.now())?.scheduled_for ?? null;

      setDetailsMissing([privateDetails, profilesResult, checkInsResult, flagsResult, assignmentsResult, inboxResult, bookedResult].some((r) => !!(r as { error?: unknown }).error));
      const profileById = new Map<string, BatchProfileRow>((profilesResult.data ?? []).map((p) => [p.id, p]));
      const checkInsByClientId = new Map<string, BatchCheckInRow[]>();
      for (const row of checkInsResult.data ?? []) {
        const list = checkInsByClientId.get(row.client_id) ?? [];
        list.push(row);
        checkInsByClientId.set(row.client_id, list);
      }
      const flagsByClientId = new Map<string, BatchRiskFlagRow[]>();
      for (const row of flagsResult.data ?? []) {
        const list = flagsByClientId.get(row.client_id) ?? [];
        list.push(row);
        flagsByClientId.set(row.client_id, list);
      }
      const assignmentsByClientId = new Map<string, BatchAssignmentRow[]>();
      for (const row of (assignmentsResult.data ?? []) as BatchAssignmentRow[]) {
        const list = assignmentsByClientId.get(row.client_id) ?? [];
        list.push(row);
        assignmentsByClientId.set(row.client_id, list);
      }

      const enrichedClients: Client[] = clientsData.map((client, idx) => {
        const isExternal = !!client.external_client_id && !client.client_user_id;
        const lookupId = isExternal ? client.external_client_id! : client.client_user_id!;

        const fallbackName = t('console.defaultClientName', { number: idx + 1 });
        const customLabel = (client.settings as any)?.custom_label as string | null;
        const baseNickname = customLabel || profileById.get(lookupId)?.nickname || fallbackName;
        // An example client is always labelled, so it is never mistaken for a real person.
        const resolvedNickname = (client as { is_demo?: boolean }).is_demo && !/example|demo/i.test(baseNickname) ? say('{{baseNickname}} (example)', { baseNickname }) : baseNickname;
        const clientProfile = { nickname: resolvedNickname };

        if (client.status !== 'active') {
          return { ...client, client_user_id: lookupId, external_client_id: client.external_client_id, is_external: isExternal, profile: clientProfile, therapistClientId: client.id, isLockedByBilling: !!(client as any).is_locked_by_billing };
        }

        // External clients don't have platform data. skip clinical fetches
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
            nextSessionAt: nextSessionFor(client.id),
            isLockedByBilling: !!(client as any).is_locked_by_billing,
          };
        }

        const checkInData = checkInsByClientId.get(lookupId) ?? null;
        const flagData = flagsByClientId.get(lookupId) ?? null;
        const assignmentData = assignmentsByClientId.get(lookupId) ?? null;

        // Only when the client last checked in is used; ratings never are.
        const lastCheckIn = checkInData && checkInData.length > 0 ? checkInData[0] : null;

        const now = new Date();
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        const checkInCount14Days = checkInData
          ? checkInData.filter((c) => new Date(c.created_at) >= fourteenDaysAgo).length
          : 0;
        const daysSinceLastCheckIn = lastCheckIn
          ? Math.floor((now.getTime() - new Date(lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24))
          : null;
        const totalAssignments = assignmentData?.length || 0;
        const completedAssignments = assignmentData?.filter((a) => a.status === 'completed').length || 0;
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
          hasRiskFlag: flagData && flagData.some((f) => !f.resolved),
          assignmentCount: totalAssignments,
          pendingAssignments: assignmentData?.filter((a) => a.status !== 'completed').length || 0,
          therapistClientId: client.id,
          unreadMessages: unreadByClientId[client.id] || 0,
          waitingSince: waiting[client.id]?.since ?? null,
          practiceOverdueSince: overdueSince(assignmentData ?? []),
          nextSessionAt: nextSessionFor(client.id),
          checkInCount14Days,
          engagementLevel,
          isLockedByBilling: !!(client as any).is_locked_by_billing,
        };
      }).filter(Boolean) as Client[];

      setClients(enrichedClients);
    } else {
      setDetailsMissing(false);
      setClients([]);
    }
    } catch (err) {
      console.error('Therapist dashboard fetchData failed', err);
      setLoadFailed(true);
      toast({ title: t('console.loadErrorTitle'), description: t('console.loadErrorDesc'), variant: 'destructive' });
      return;
    } finally {
      setLoading(false);
    }
    setHasLoaded(true);
  }, [user, t, toast, hasLoaded]);

  useEffect(() => {
    // Access is decided by RequireTherapist (role, or an approved application
    // while the role catches up). Gating on the role again here left approved
    // therapists without the role row on an endless loading screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the console's data once a user is known
    if (user) fetchData();
  }, [user, fetchData]);

  // Realtime: refresh when therapist-scoped tables change so the dashboard
  // updates without requiring a browser refresh. Filtered per table to the
  // therapist's own rows — an unfiltered subscription still only delivers
  // what RLS allows, but it makes Postgres evaluate that RLS check against
  // every insert/update/delete platform-wide for every open dashboard.
  const tcIds = useMemo(() => clients.map((c) => c.therapistClientId).filter(Boolean), [clients]);
  const clientUserIds = useMemo(
    () => clients.map((c) => c.client_user_id).filter((id): id is string => !!id),
    [clients],
  );
  const tcIdsKey = tcIds.join(',');
  const clientUserIdsKey = clientUserIds.join(',');

  useEffect(() => {
    if (!user) return;
    const channels: ReturnType<typeof supabase.channel>[] = [];
    const subscribe = (tbl: string, filter?: string) => {
      let channel = supabase.channel(`therapist-${tbl}-${user.id}-${channelId()}`);
      channel = channel.on(
        'postgres_changes',
        filter ? { event: '*', schema: 'public', table: tbl, filter } : { event: '*', schema: 'public', table: tbl },
        () => fetchData(),
      );
      channels.push(channel.subscribe());
    };

    subscribe('therapist_clients', `therapist_user_id=eq.${user.id}`);
    subscribe('client_invitations', `therapist_user_id=eq.${user.id}`);
    subscribe('therapist_assignments', `therapist_id=eq.${user.id}`);
    subscribe('therapist_session_notes', `therapist_id=eq.${user.id}`);
    // These three depend on the caseload being loaded first (they filter by
    // therapist_client_id / client_user_id, not a direct therapist column) —
    // skipped until there's something to scope to, then re-subscribed
    // whenever the caseload changes.
    if (tcIdsKey) {
      subscribe('session_requests', `therapist_client_id=in.(${tcIdsKey})`);
      subscribe('therapist_client_messages', `therapist_client_id=in.(${tcIdsKey})`);
    }
    if (clientUserIdsKey) {
      subscribe('risk_flags', `user_id=in.(${clientUserIdsKey})`);
    }

    return () => {
      channels.forEach((c) => supabase.removeChannel(c));
    };
  }, [user, fetchData, tcIdsKey, clientUserIdsKey]);

  // Unified add-client flow: one form, backend routes to existing user vs external.
  const handleAddClient = async (payload: { name: string; email: string; note?: string }) => {
    if (!canAddClient) {
      setUpgradeReason('limit_reached');
      setUpgradeModalOpen(true);
      return;
    }
    setInviting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const freshToken = sessionData?.session?.access_token;
      const { data, error } = await supabase.functions.invoke('invite-or-attach-client', {
        body: payload,
        headers: freshToken ? { Authorization: `Bearer ${freshToken}` } : undefined,
      });
      // Non-2xx responses arrive as `error` with the real body on error.context,
      // so read that before falling back to a generic message.
      let serverErr = (data as any)?.error as string | undefined;
      let serverMessage: string | undefined;
      if (error) {
        try {
          const body = await (error as any)?.context?.json?.();
          serverErr = body?.error ?? serverErr;
          serverMessage = body?.message;
        } catch { /* body unavailable */ }
      }

      // Server-side plan-limit rejection (safety net if the client cache is stale).
      if (serverErr === 'client_limit_reached') {
        setUpgradeReason('limit_reached');
        setUpgradeModalOpen(true);
        checkSubscription();
        toast({
          title: t('console.addClient.limitReachedTitle'),
          description: t('console.addClient.limitReachedDesc'),
        });
        return;
      }
      if (error) {
        const friendly: Record<string, string> = {
          already_pending: t('console.addClient.errors.already_pending'),
          cannot_invite_self: t('console.addClient.errors.cannot_invite_self'),
          forbidden: t('console.addClient.errors.forbidden'),
          email_send_failed: t('console.addClient.errors.email_send_failed'),
        };
        throw new Error(
          (serverErr && friendly[serverErr]) || serverMessage || t('console.addClient.genericError'),
        );
      }
      // Activation funnel: therapist sent an invitation.
      void import('@/lib/activationAnalytics')
        .then(({ fireActivation }) => fireActivation('therapist_invite_sent', user?.id, { mode: (data as any)?.mode ?? 'unknown' }))
        .catch(() => {/* non-critical: never surfaces to the therapist */});

      // The reply is the same whether or not the address has an account.
      const res = (data ?? {}) as { alreadyConnected?: boolean; alreadyInvited?: boolean; emailSent?: boolean };
      if (res.alreadyConnected) {
        toast({
          title: t('console.addClient.alreadyConnectedTitle'),
          description: t('console.addClient.alreadyConnectedDesc', { name: payload.name }),
        });
      } else if (res.alreadyInvited) {
        toast({
          title: t('console.addClient.alreadyInvitedTitle'),
          description: t('console.addClient.alreadyInvitedDesc', { name: payload.name }),
        });
      } else {
        toast({
          title: res.emailSent === false ? t('console.addClient.clientAddedTitle') : t('console.addClient.emailSentTitle'),
          description: res.emailSent === false
            ? t('console.addClient.clientAddedDesc', { name: payload.name })
            : t('console.addClient.emailSentDesc', { name: payload.name }),
          variant: res.emailSent === false ? 'destructive' : undefined,
        });
      }
      setInviteOpen(false);
      fetchData();
    } catch (err: any) {
      toast({
        title: t('console.addClient.failTitle'),
        description: err?.message || t('console.addClient.failDesc'),
        variant: 'destructive',
      });
    } finally {
      setInviting(false);
    }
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
      if (!row) throw new Error(t('console.removeClient.notFound'));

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

      toast({ title: t('console.removeClient.successTitle'), description: t('console.removeClient.successDesc') });
      setClients(prev => prev.filter(c =>
        (c.therapistClientId ?? c.id) !== therapistClientId,
      ));
      fetchData();
    } catch (err: any) {
      toast({ title: t('console.removeClient.errorTitle'), description: err.message || t('console.removeClient.errorDesc'), variant: 'destructive' });
    }
  }, [user, toast, fetchData, t]);

  const handleCreateAssignment = async (data: ShareWithClientInput) => {
    setAssigning(true);
    try {
      const { failed } = await shareWithClients(user!.id, data);
      if (failed > 0) {
        toast({ title: t('assignments.bulkAssignError'), variant: "destructive" });
      } else {
        const names = clients
          .filter((c) => data.clientIds.includes(c.client_user_id) && c.profile.nickname)
          .map((c) => c.profile.nickname as string);
        toast({
          title: names.length === data.clientIds.length && names.length > 0 && names.length <= 3
            ? t('assignments.sentToNames', { names: names.join(', '), defaultValue: 'Sent to {{names}}' })
            : say(data.clientIds.length === 1 ? 'Sent' : 'Sent to {{people}} people', { people: data.clientIds.length }),
          description: t('assignments.sentWhere', 'It shows in their Care plan.'),
        });
        setAssignOpen(false);
        fetchData();
      }
    } catch {
      toast({ title: t('console.createAssignment.errorTitle'), description: t('console.createAssignment.errorDesc'), variant: "destructive" });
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
      if (data?.declined) {
        toast({
          title: t('console.sessionPrepGen.unavailableTitle'),
          description: data.message || t('console.sessionPrepGen.unavailableDesc'),
        });
        return;
      }
      setSessionPrep(data.summary);
      const now = new Date();
      setPrepGeneratedAt(now);
      // Kept for this visit only. It is not written to the connection row,
      // because the client's own account can read that row.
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
        return prev.map(c =>
          c.client_user_id === clientId ? { ...c, settings: newSettings } : c
        );
      });
    } catch (err) {
      console.error('Error generating session prep:', err);
      toast({ title: t('console.sessionPrepGen.errorTitle'), description: t('console.sessionPrepGen.errorDesc'), variant: "destructive" });
    } finally {
      setPrepLoading(false);
    }
  }, [toast, t]);

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- same root cause as the suppressed call site above (line ~170): this callback is invoked from an effect declared earlier in the file, so it can't be added to that effect's own deps array without a forward-reference ReferenceError at runtime (deps arrays are evaluated eagerly, unlike effect bodies). Verified: adding it there throws immediately on render.
  const handleSessionPrepClientSelect = useCallback((clientId: string) => {
    setPrepClientId(clientId);
    const client = clients.find(c => c.client_user_id === clientId);
    const cached = (client as any)?.settings?.lastPrepSummary as { content: string; generatedAt: string } | undefined;
    if (cached?.content) {
      setSessionPrep(cached.content);
      setPrepGeneratedAt(new Date(cached.generatedAt));
    } else {
      setSessionPrep(null);
      setPrepGeneratedAt(null);
      handleGenerateSessionPrep(clientId);
    }
  }, [clients, handleGenerateSessionPrep]);

  const activeClients = clients.filter(c => c.status === 'active');
  const pendingClients = clients.filter(c => c.status === 'pending');
  const hasAnyClient = activeClients.length > 0 || pendingClients.length > 0;

  // Note: the first-client invite now lives at the end of the therapist
  // onboarding flow (TherapistIntake step 6), so we no longer auto-open
  // the FirstClientGuide modal here. The TherapistEmptyState below still
  // surfaces a single, clear "Add your first client" CTA for therapists
  // who skipped onboarding's invite step.

  // Email deep-links (e.g. the "Review request" button) can land here while the
  // visitor is signed out. Redirect them to sign in preserving the full return
  // path so they land on the requests view — never stick on the loading gate.
  // Tells AppTour the splash has actually given way to real content, so its
  // first-run timer can wait for this instead of showing itself over
  // whatever's still on screen. Fires once per mount, the first time the
  // gate below clears. Computed and run before any early return so this
  // hook call stays unconditional across renders.
  const therapistSplashGateStuck = authLoading || (loading && !hasLoaded);
  useEffect(() => {
    if (therapistSplashGateStuck) return;
    markDashboardPainted('/therapist');
  }, [therapistSplashGateStuck]);

  if (!authLoading && !user) {
    const returnPath = `/therapist${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return <Navigate to={`/auth?redirect=${encodeURIComponent(returnPath)}`} replace />;
  }

  if (authLoading || decidingWelcome || (loading && !hasLoaded)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  if (loadFailed && !hasLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <LoadFailed onRetry={() => { void fetchData(); }} message={t('console.loadErrorTitle')} className="w-full max-w-md" />
      </div>
    );
  }

  const timeOfDay = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening';
  const greeting = profile?.nickname ? `${t(`dashboard.greeting.${timeOfDay}`)}, ${profile.nickname}` : t('console.welcomeBack');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        if (!hasAnyClient && !emptyStateBypassed) {
          return (
            <TherapistEmptyState
              onAddFirstClient={() => setFirstClientGuideOpen(true)}
              onBrowseAnyway={() => setEmptyStateBypassed(true)}
              onTryExample={() => setExampleClientOpen(true)}
            />
          );
        }
        return (
          <>
            {/* Between-session preferences are now compulsory during onboarding,
                so the dashboard no longer nags about them. */}

            {subscriptionStatus && isLapsed && (
              <PageContainer size="console" className="pt-4">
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
              </PageContainer>
            )}
            {subscriptionStatus && !isLapsed && isNearLimit && (
              <PageContainer size="console" className="pt-4">
                <SubscriptionStatusBanner
                  tier={subscriptionStatus.tier}
                  currentClientCount={subscriptionStatus.currentClientCount}
                  clientLimit={subscriptionStatus.clientLimit}
                  usagePercentage={usagePercentage}
                  isNearLimit={isNearLimit}
                  onUpgrade={openCustomerPortal}
                  onManageBilling={openCustomerPortal}
                />
              </PageContainer>
            )}
            <HomeView

              activeClients={activeClients}
              assignments={assignments}
              sessionsThisWeek={sessionsThisWeek}
              onSelectClient={(client) => setSelectedClient(client)}
              onInviteClick={() => setInviteOpen(true)}
              onAddExampleClient={() => setExampleClientOpen(true)}
              onOpenView={(v) => goToView(v)}
              onRemoveDemoClients={async () => {
                if (!user) return;
                const { error } = await (supabase as any).rpc('dismiss_demo_client', { p_therapist_id: user.id });
                if (error) notifyChangeFailed();
                fetchData();
              }}
            />
          </>
        );


      case 'clients':
        return (
          <div className="p-4 sm:p-6">
            <ClientsTab
              activeClients={activeClients}
              pendingClients={clients.filter(c => c.status === 'pending')}
              pendingInvitations={pendingInvitations}
              therapistId={user!.id}
              onInviteClick={() => setInviteOpen(true)}
              onChat={(info) => handleOpenChat(info)}
              onVideo={(info) => { setVideoClient(info); setVideoModalOpen(true); }}
              onRemoveClient={handleRemoveClient}
              onNameChange={undefined}
              onAssignExercise={(clientUserId) => {
                setAssignDefaultClientIds([clientUserId]);
                setAssignOpen(true);
              }}
              onRefresh={fetchData}
              clientsRemaining={!subscriptionStatus ? undefined : subscriptionStatus.effectiveClientLimit >= 999999 ? null : Math.max(0, subscriptionStatus.effectiveClientLimit - subscriptionStatus.currentClientCount)}
              onUpgrade={() => { setUpgradeReason('limit_reached'); setUpgradeModalOpen(true); }}

              onOpenPrepInWorkspace={(clientId) => {
                setWorkspaceClientId(clientId);
                setWorkspaceInitialTab('brief');
                handleSessionPrepClientSelect(clientId);
                goToView('workspace');
              }}
              onOpenClient={(clientId) => { setWorkspaceClientId(clientId); goToView('workspace'); }}
              initialClientId={clientsInitialClientId}
              onInitialClientConsumed={() => setClientsInitialClientId(null)}
            />
          </div>
        );

      case 'tasks':
        return <TherapistTaskManager clients={activeClients} />;

      case 'requests':
        return <TherapistRequestsView onAddClient={() => setInviteOpen(true)} />;

      case 'sessions':
        return (
          <TherapistSessionsView
            activeClients={activeClients}
            onNavigate={goToView}
            onManageAvailability={() => goToProfileSection('availability')}
            onAddClient={() => setInviteOpen(true)}
            onOpenSessionNotes={(clientId) => { setWorkspaceClientId(clientId); goToView('workspace'); }}
          />
        );
      case 'messages':
        return <TherapistMessagesView activeClients={activeClients} onOpenWorkspace={(clientUserId) => { setWorkspaceClientId(clientUserId); goToView('workspace'); }} />;

      case 'workspace': {
        // An older link can name someone who is no longer their client: never open another person's page instead.
        const asked = searchParams.get('client') ?? workspaceClientId;
        if (asked && activeClients.length > 0 && !activeClients.some((c) => c.client_user_id === asked)) {
          return (
            <div className="mx-auto max-w-md px-5 py-20 text-center">
              <h1 className="font-display text-[26px] font-normal text-foreground">{say("You're not connected to this person")}</h1>
              <p className="mt-2 text-[16px] text-muted-foreground">{say('Only people you are connected to now have a page here.')}</p>
              <Button className="mt-6 h-12 rounded-full px-7" onClick={() => { setWorkspaceClientId(null); goToView('clients'); }}>{say('See your clients')}</Button>
            </div>
          );
        }
        return (
          <div className="px-5 pb-6 md:px-8 md:py-6 lg:px-10">
            <TherapistWorkspace
              activeClients={activeClients}
              onNavigate={goToView}
              initialClientId={workspaceClientId}
              initialTab={workspaceInitialTab}
              onInitialTabConsumed={() => setWorkspaceInitialTab(null)}
              onAssign={(clientUserId) => { setAssignDefaultClientIds([clientUserId]); setAssignOpen(true); }}
              onMessage={handleOpenChat}
              allAssignments={assignments}
              prepClientId={prepClientId}
              sessionPrep={sessionPrep}
              prepLoading={prepLoading}
              prepGeneratedAt={prepGeneratedAt}
              onPrepClientSelect={handleSessionPrepClientSelect}
              onGenerateSessionPrep={handleGenerateSessionPrep}
            />
          </div>
        );
      }

      case 'saved':
        return (
          <TherapistSavedView
            activeClients={activeClients}
            onOpenClient={(clientId) => { setWorkspaceClientId(clientId); goToView('workspace'); }}
          />
        );

      case 'insights':
      case 'analytics':
        return (
          <TherapistInsightsHub
            key={activeView}
            initialTab={activeView === 'analytics' ? 'numbers' : 'patterns'}
            patterns={<TherapistInsightsView activeClients={activeClients} />}
            numbers={(
          <TherapistAnalyticsView
            activeClients={activeClients}
            assignments={assignments}
            sessionsThisWeek={sessionsThisWeek}
            noShowRate={noShowRate}
            onViewDisengagedClients={() => goToView('clients')}
          />
            )}
          />
        );

      case 'notifications':
        return <TherapistNotificationsView />;


      case 'admin':
        return <TherapistAdminView />;

      case 'settings':
        return (
          <TherapistSettingsView
            activeClients={activeClients}
            onNavigate={goToView}
            onManageAvailability={() => goToProfileSection('availability')}
          />
        );

      case 'profile':
        return (
          <div>
            <TherapistProfileView activeClients={activeClients} onNavigate={goToView} initialSection={searchParams.get('section') ?? undefined} />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {user && <RequiredProfileQuestions userId={user.id} />}
      <TherapistLayout activeView={activeView} onViewChange={goToView}>
        {/* Section-level transition between console views (Home/Clients/Workspace/etc).
            Keyed by activeView only, so a view's own internal loading state
            (e.g. HomeView's sub-fetch skeletons) never re-triggers this fade —
            it only runs on an actual section switch. */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={reduceMotion ? false : pageTransition.initial}
            animate={pageTransition.animate}
            exit={reduceMotion ? undefined : pageTransition.exit}
            transition={reduceMotion ? { duration: 0 } : pageTransition.transition}
          >
            {detailsMissing && (
              <LoadFailed
                className="m-4 border-destructive/30"
                onRetry={() => { void fetchData(); }}
                message={t('console.detailsMissing', 'Some client information could not load, which may include safety flags. Do not read this page as all clear.')}
              />
            )}
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </TherapistLayout>

      <TherapistUpgradeModal open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen} reason={upgradeReason} />
      <ExampleClientDialog
        open={exampleClientOpen}
        onOpenChange={setExampleClientOpen}
        onAdded={() => { void fetchData(); checkSubscription(); }}
        onOpenWorkspace={(clientId) => { setWorkspaceClientId(clientId); goToView('workspace'); }}
        onOpenClients={() => goToView('clients')}
      />
      <AddClientDialog open={inviteOpen} onOpenChange={setInviteOpen} onAdd={handleAddClient} isInviting={inviting} canAddClient={!!subscriptionStatus && canAddClient} onUpgrade={() => { setUpgradeReason('limit_reached'); setUpgradeModalOpen(true); }} />
      <FirstClientGuide
        open={firstClientGuideOpen}
        onOpenChange={setFirstClientGuideOpen}
        onAdd={async (payload) => {
          await handleAddClient(payload);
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

      
    </>
  );
}

