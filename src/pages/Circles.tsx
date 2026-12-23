import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSubscription } from '@/hooks/useSubscription';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import circlesPhoto from '@/assets/home-valley.webp';
import { markCircleVisited } from '@/hooks/useFirstDayChecklist';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import {
  CommunityRulesCard,
  WaitlistInviteBanner,
  MyCirclesSection,
  TOPIC_LABELS,
} from '@/components/circles';
import { CircleTopicCard } from '@/components/circles/CircleTopicCard';
import { ChevronDown } from 'lucide-react';
import type { AgendaTemplate, Circle, CircleMember, WaitlistInvite, GroupedCircles } from '@/components/circles';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';

/** How long a crisis flag pauses joining live Circles. */
const CIRCLE_RISK_HOLD_DAYS = 7;

const sectionLabel = 'mx-1 mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';
const HOW_STEPS: [string, string][] = [
  ['Join a circle', 'A small group with a similar experience.'],
  ['Meet live', 'A moderator starts and guides each session.'],
  ['Share only what you want', 'Listening is always enough.'],
];

export default function Circles() {
  const { t } = useTranslation('circles');
  usePageMeta(PAGE_META.circles);
  useEffect(() => { markCircleVisited(); }, []);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [meetingLinks, setMeetingLinks] = useState<Record<string, string | null>>({});
  const [agendaTemplates, setAgendaTemplates] = useState<AgendaTemplate[]>([]);
  const [memberships, setMemberships] = useState<CircleMember[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [waitlistCounts, setWaitlistCounts] = useState<Record<string, number>>({});
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [pendingInvite, setPendingInvite] = useState<WaitlistInvite | null>(null);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportNotes, setReportNotes] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportingCircle, setReportingCircle] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [topicFilter, setTopicFilter] = useState('all');

  const { user, profile, userRole, loading: authLoading } = useAuth();
  const { loading: subscriptionLoading } = useSubscription();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/immutability -- async fetch-on-mount (setState runs after the awaited calls resolve); fetchData is a ~90-line function declared below, only ever invoked after mount, by which point it's assigned
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoadError(false);
    try {
      // Six independent queries — run them together instead of one after
      // another. The per-membership meeting-link lookup still has to wait
      // for memberData since it needs each membership's circle_id.
      const [
        { data: circleData, error: circleError },
        { data: agendaData },
        { data: memberData, error: memberError },
        { data: countData },
        { data: inviteData },
        { data: flagData, error: flagError },
      ] = await Promise.all([
        // circles_public inherits the base circles table's own RLS, which
        // has no policy letting a non-member see a circle at all — this
        // RPC is a SECURITY DEFINER function exposing the same safe
        // columns regardless of membership, so browsing actually works.
        // The query builder's .order() doesn't apply to RPC results, so
        // sorting happens client-side below instead.
        (supabase.rpc as any)('get_discoverable_circles'),
        supabase.from('agenda_templates').select('*').order('phase', { ascending: true }),
        supabase.from('circle_members').select('*').eq('user_id', user!.id),
        supabase.rpc('get_circle_member_counts'),
        supabase
          .from('circle_waitlist_invites')
          .select('*')
          .eq('user_id', user!.id)
          .eq('status', 'pending')
          .gt('expires_at', new Date().toISOString())
          .limit(1),
        // A recent flag pauses joining live group sessions for a week. It
        // lifts on its own: nobody monitors flags, so it must never depend
        // on someone resolving it.
        supabase.from('risk_flags').select('id').eq('user_id', user!.id).eq('resolved', false)
          .gte('created_at', new Date(Date.now() - CIRCLE_RISK_HOLD_DAYS * 24 * 60 * 60 * 1000).toISOString()).limit(1),
      ]);

      // The queries report failures as `error`; without this a failed load
      // said "no circles are open" and "you haven't joined one".
      const failure = circleError ?? memberError ?? flagError;
      if (failure) throw failure;

      if (circleData) {
        const sorted = [...(circleData as Circle[])].sort((a, b) =>
          a.topic === b.topic ? a.circle_label.localeCompare(b.circle_label) : a.topic.localeCompare(b.topic),
        );
        setCircles(sorted);
      }
      if (agendaData) setAgendaTemplates(agendaData as AgendaTemplate[]);

      if (memberData) {
        setMemberships(memberData);

        const activeMemberships = memberData.filter(m => m.status === 'active');
        const linkPromises = activeMemberships.map(async (m) => {
          const { data: linkData } = await supabase
            .rpc('get_circle_meeting_link', { _circle_id: m.circle_id });
          return { circleId: m.circle_id, link: linkData };
        });

        const links = await Promise.all(linkPromises);
        const linkMap: Record<string, string | null> = {};
        links.forEach(({ circleId, link }) => {
          linkMap[circleId] = link;
        });
        setMeetingLinks(linkMap);
      }

      if (countData) {
        const activeCounts: Record<string, number> = {};
        const waitCounts: Record<string, number> = {};
        countData.forEach((row: { circle_id: string; active_count: number; waitlist_count: number }) => {
          activeCounts[row.circle_id] = Number(row.active_count) || 0;
          waitCounts[row.circle_id] = Number(row.waitlist_count) || 0;
        });
        setMemberCounts(activeCounts);
        setWaitlistCounts(waitCounts);
      }

      if (inviteData && inviteData.length > 0) {
        setPendingInvite(inviteData[0] as WaitlistInvite);
      } else {
        setPendingInvite(null);
      }

      setHasRiskFlag(flagData && flagData.length > 0);
    } catch (error) {
      console.error('Failed to load circles data:', error);
      setLoadError(true);
      toast({
        title: t('circlesPage.toasts.couldNotLoadTitle'),
        description: t('circlesPage.toasts.couldNotLoadDesc'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getAgendaForCircle = (circle: Circle): AgendaTemplate | null => {
    if (!circle.agenda_template_id) return null;
    return agendaTemplates.find(a => a.id === circle.agenda_template_id) || null;
  };

  const getMembershipStatus = (circleId: string) => {
    const membership = memberships.find((m) => m.circle_id === circleId);
    return membership?.status || null;
  };

  const hasActiveCircle = () => {
    if (userRole === 'admin' || userRole === 'moderator') {
      return false;
    }
    return memberships.some((m) => m.status === 'active');
  };

  const groupCirclesByTopic = (): GroupedCircles[] => {
    const groups: Record<string, GroupedCircles> = {};
    
    circles.forEach(circle => {
      if (!groups[circle.topic]) {
        const agenda = getAgendaForCircle(circle);
        groups[circle.topic] = {
          topic: circle.topic,
          topicLabel: TOPIC_LABELS[circle.topic] || circle.topic,
          agenda,
          circles: []
        };
      }
      groups[circle.topic].circles.push(circle);
    });

    return Object.values(groups).sort((a, b) => a.topicLabel.localeCompare(b.topicLabel));
  };

  const isTopicFullyBooked = (group: GroupedCircles): boolean => {
    return group.circles.every(circle => {
      const count = memberCounts[circle.id] || 0;
      return count >= circle.max_size;
    });
  };

  const handleJoinCircle = async (circleId: string) => {
    if (!user) return;

    const circle = circles.find((c) => c.id === circleId);
    if (!circle) return;

    const isStaff = userRole === 'admin' || userRole === 'moderator';

    if (!isStaff && hasActiveCircle()) {
      const activeMembership = memberships.find(m => m.status === 'active');
      const activeCircle = circles.find(c => c.id === activeMembership?.circle_id);
      const circleDisplayName = activeCircle
        ? `${activeCircle.title} ${activeCircle.circle_label}`
        : t('circlesPage.anotherCircle');
      toast({
        title: t('circlesPage.toasts.alreadyInCircleTitle'),
        description: t('circlesPage.toasts.alreadyInCircleDesc', { circle: circleDisplayName }),
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // join_circle is a SECURITY DEFINER RPC: a regular member's own
      // RLS/trigger rules block both a direct active-status insert and a
      // self-promotion update, so the join-or-waitlist decision and the
      // write both have to happen inside the function, not here.
      const { data: result, error } = await (supabase.rpc as any)('join_circle', { p_circle_id: circleId });
      if (error) throw error;

      await fetchData();

      if (result === 'already_active') {
        toast({
          title: t('circlesPage.toasts.alreadyMemberTitle'),
          description: t('circlesPage.toasts.alreadyMemberDesc'),
        });
      } else if (result === 'waitlist') {
        toast({
          title: t('circlesPage.toasts.onWaitlistTitle'),
          description: t('circlesPage.toasts.onWaitlistDesc'),
        });
      } else {
        const { count: circleCount } = await supabase
          .from('circle_members')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'active');

        await checkAndUnlockAchievements({
          circleJoin: circleCount || 0,
        });

        toast({
          title: t('circlesPage.toasts.joinedCircleTitle'),
          description: t('circlesPage.toasts.joinedCircleDesc'),
        });
      }
    } catch (error: any) {
      toast({
        title: t('circlesPage.toasts.errorTitle'),
        description: error.message || t('circlesPage.toasts.somethingWentWrong'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveCircle = async (circleId: string) => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user.id);

      if (error) throw error;

      // The next person on the waitlist is invited by the database when a
      // seat frees up; members cannot trigger invitations themselves.

      await fetchData();
      
      toast({
        title: t('circlesPage.toasts.leftCircleTitle'),
        description: t('circlesPage.toasts.leftCircleDesc'),
      });
    } catch (error: any) {
      toast({
        title: t('circlesPage.toasts.errorTitle'),
        description: error.message || t('circlesPage.toasts.somethingWentWrong'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvite = async () => {
    if (!pendingInvite || !user) return;

    const isStaff = userRole === 'admin' || userRole === 'moderator';
    
    if (!isStaff && hasActiveCircle()) {
      toast({
        title: t('circlesPage.toasts.alreadyInCircleTitle'),
        description: t('circlesPage.toasts.oneCircleAtATime'),
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { error: inviteError } = await supabase
        .from('circle_waitlist_invites')
        .update({ status: 'accepted' })
        .eq('id', pendingInvite.id);
      if (inviteError) throw inviteError;

      // promote_own_circle_membership is a SECURITY DEFINER RPC: the
      // self-status-change trigger on circle_members blocks a member from
      // promoting their own row from waitlist to active directly.
      const { error: promoteError } = await (supabase.rpc as any)('promote_own_circle_membership', {
        p_circle_id: pendingInvite.circle_id,
      });
      if (promoteError) throw promoteError;

      await fetchData();
      
      toast({
        title: t('circlesPage.toasts.welcomeToCircleTitle'),
        description: t('circlesPage.toasts.welcomeToCircleDesc'),
      });
    } catch (error: any) {
      toast({
        title: t('circlesPage.toasts.errorTitle'),
        description: error.message || t('circlesPage.toasts.somethingWentWrong'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeclineInvite = async () => {
    if (!pendingInvite || !user) return;

    setLoading(true);
    try {
      const { error: declineError } = await supabase
        .from('circle_waitlist_invites')
        .update({ status: 'declined' })
        .eq('id', pendingInvite.id);
      if (declineError) throw declineError;

      const { error: leaveError } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', pendingInvite.circle_id)
        .eq('user_id', user.id);
      if (leaveError) throw leaveError;

      await fetchData();
      
      toast({
        title: t('circlesPage.toasts.inviteDeclinedTitle'),
        description: t('circlesPage.toasts.inviteDeclinedDesc'),
      });
    } catch (error: any) {
      toast({
        title: t('circlesPage.toasts.errorTitle'),
        description: error.message || t('circlesPage.toasts.somethingWentWrong'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async () => {
    if (!user || !reportingCircle || !reportType) return;

    const sanitizedNotes = reportNotes.trim().slice(0, 1000) || null;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('moderation_logs')
        .insert({
          circle_id: reportingCircle,
          reporter_user_id: user.id,
          incident_type: reportType as any,
          notes: sanitizedNotes
        });

      if (error) throw error;

      setReportDialogOpen(false);
      setReportNotes('');
      setReportType('');
      setReportingCircle(null);

      toast({
        title: t('circlesPage.toasts.reportSubmittedTitle'),
        description: t('circlesPage.toasts.reportSubmittedDesc'),
      });
    } catch (error: any) {
      toast({
        title: t('circlesPage.toasts.errorTitle'),
        description: error.message || t('circlesPage.toasts.somethingWentWrong'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || subscriptionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  const groupedCircles = groupCirclesByTopic();
  const showMyCircles = memberships.some((m) => m.status === 'active');
  const userZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zones = Array.from(new Set(circles.map((c) => c.timezone).filter(Boolean)));
  const zoneNote = zones.length === 1
    ? zones[0] === userZone
      ? t('circlesPage.zoneYours', 'Times are in your time zone.')
      : t('circlesPage.zoneOther', 'Times are {{zone}} time.', { zone: (zones[0].split('/').pop() ?? zones[0]).replace(/_/g, ' ') })
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DesktopShell className="flex flex-col flex-1">
      <main className="flex-1 w-full px-4 sm:px-6 pt-3 pb-24 md:pb-8">
        <div className="max-w-3xl mx-auto">
          <PhotoHeader
            image={circlesPhoto}
            back={{ label: t('circlesPage.back', 'Back'), fallback: '/dashboard' }}
            kicker={t('circlesPage.title')}
            title={<>{t('circlesPage.heroA', "You're")} <em className="font-light">{t('circlesPage.heroB', 'not the only one.')}</em></>}
            subtitle={t('circlesPage.heroSub', 'Small groups, led by a trained moderator.')}
          />

          <div className="mt-8">
            <h2 className={sectionLabel}>{t('circlesPage.yourCircle', 'Your circle')}</h2>
            {showMyCircles ? (
              <MyCirclesSection
                memberships={memberships}
                circles={circles}
                meetingLinks={meetingLinks}
                memberCounts={memberCounts}
                loading={loading}
                onLeave={handleLeaveCircle}
                report={{
                  openFor: reportDialogOpen ? reportingCircle : null,
                  onOpenChange: (circleId, open) => { setReportDialogOpen(open); if (open) setReportingCircle(circleId); },
                  reportType,
                  reportNotes,
                  loading,
                  onTypeChange: setReportType,
                  onNotesChange: setReportNotes,
                  onSubmit: handleReport,
                }}
              />
            ) : (
              <p className="rounded-[20px] border border-border/70 bg-card p-4 text-center text-[14px] text-muted-foreground">
                {t('circlesPage.noneJoined', "You haven't joined a circle yet.")}
              </p>
            )}
          </div>

          {hasRiskFlag && (
            <div className="mt-6 rounded-[20px] border border-destructive/30 bg-destructive/10 p-4">
              <p className="text-sm text-destructive">
                <Trans
                  t={t}
                  i18nKey="circlesPage.riskFlagNotice"
                  components={{ link: <Link to="/get-help" className="underline" /> }}
                />
              </p>
            </div>
          )}

          {pendingInvite && (
            <div className="mt-6">
              <WaitlistInviteBanner
                invite={pendingInvite}
                circles={circles}
                loading={loading}
                onAccept={handleAcceptInvite}
                onDecline={handleDeclineInvite}
              />
            </div>
          )}

          <h2 id="circle-list" className={sectionLabel + ' mt-8 scroll-mt-24'}>{t('circlesPage.findACircle', 'Find a circle')}</h2>
          {groupedCircles.length > 1 && (
            <div role="group" aria-label={t('circlesPage.topicFilter', 'Topics')} className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 [scrollbar-width:none]">
              {[{ topic: 'all', topicLabel: t('circlesPage.allTopics', 'All') }, ...groupedCircles].map((g) => (
                <button
                  key={g.topic}
                  type="button"
                  aria-pressed={topicFilter === g.topic}
                  onClick={() => setTopicFilter(g.topic)}
                  className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[13.5px] font-semibold ${topicFilter === g.topic ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-foreground/80 hover:bg-muted/40'}`}
                >
                  {g.topicLabel}
                </button>
              ))}
            </div>
          )}
          <div className="space-y-4">
            {!loading && circles.length === 0 && (
              <div className="rounded-[20px] border border-border/70 bg-card p-5 text-center">
                <p className="text-sm text-muted-foreground">
                  {loadError ? t('circlesPage.couldNotLoadCircles') : t('circlesPage.noCirclesAvailable')}
                </p>
                {loadError && (
                  <button type="button" onClick={() => fetchData()} className="mt-2 min-h-10 text-sm font-semibold text-forest hover:underline">
                    {t('circlesPage.tryAgain')}
                  </button>
                )}
              </div>
            )}
            {groupedCircles.filter((g) => topicFilter === 'all' || g.topic === topicFilter).map((group) => (
              <CircleTopicCard
                key={group.topic}
                group={group}
                memberCounts={memberCounts}
                statusFor={getMembershipStatus}
                hasRiskFlag={hasRiskFlag}
                loading={loading}
                showZone={zones.length > 1}
                onJoin={handleJoinCircle}
              />
            ))}
          </div>
          {zoneNote && <p className="mt-3 text-center text-[12.5px] text-muted-foreground">{zoneNote}</p>}

          <div className="mt-8 space-y-2.5">
            <details className="group rounded-[20px] border border-border/70 bg-card">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                {t('circlesPage.howItWorks', 'How circles work')}
                <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ol className="divide-y divide-border/60 px-4 pb-2">
                {HOW_STEPS.map(([title, body], i) => (
                  <li key={title} className="flex gap-3 py-3">
                    <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-forest text-[13px] font-bold text-forest-foreground">{i + 1}</span>
                    <span>
                      <span className="block text-[15px] font-semibold text-foreground">{t(`circlesPage.how.${i}.title`, title)}</span>
                      <span className="block text-[13px] text-muted-foreground">{t(`circlesPage.how.${i}.body`, body)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </details>
            <CommunityRulesCard />
          </div>
        </div>
      </main>
      </DesktopShell>

      <MobileBottomNav />

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        achievement={newlyUnlocked}
        onClose={dismissNewlyUnlocked}
      />
    </div>
  );
}
