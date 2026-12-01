import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, Sprout } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSubscription } from '@/hooks/useSubscription';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PagePurpose } from '@/components/layout/PagePurpose';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { markCircleVisited } from '@/hooks/useFirstDayChecklist';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import {
  CirclesHeader,
  CommunityRulesCard,
  WaitlistInviteBanner,
  CircleCard,
  TopicAgendaAccordion,
  MyCirclesSection,
  DAY_NAMES,
  TOPIC_LABELS,
} from '@/components/circles';
import { PremiumGateView } from '@/components/tracks';
import type { AgendaTemplate, Circle, CircleMember, WaitlistInvite, GroupedCircles } from '@/components/circles';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';

/** How long a crisis flag pauses joining live Circles. */
const CIRCLE_RISK_HOLD_DAYS = 7;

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

  const { user, profile, userRole, loading: authLoading } = useAuth();
  const { isPremium, loading: subscriptionLoading } = useSubscription();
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
        { data: circleData },
        { data: agendaData },
        { data: memberData },
        { data: countData },
        { data: inviteData },
        { data: flagData },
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

    const membership = memberships.find(m => m.circle_id === circleId);
    const wasActive = membership?.status === 'active';

    setLoading(true);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user.id);

      if (error) throw error;

      if (wasActive) {
        await triggerWaitlistInvite(circleId);
      }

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

  const triggerWaitlistInvite = async (circleId: string) => {
    // advance_circle_waitlist is a SECURITY DEFINER RPC: the INSERT policy
    // on circle_waitlist_invites is admin/moderator-only, so a regular
    // member who just left or declined can't create the next invite
    // directly — the RPC does the capacity check and the write for them.
    const { error } = await (supabase.rpc as any)('advance_circle_waitlist', { p_circle_id: circleId });
    if (error) console.error('Failed to advance circle waitlist:', error);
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
      await supabase
        .from('circle_waitlist_invites')
        .update({ status: 'declined' })
        .eq('id', pendingInvite.id);

      await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', pendingInvite.circle_id)
        .eq('user_id', user.id);

      await triggerWaitlistInvite(pendingInvite.circle_id);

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

  // Premium gate
  if (!isPremium) {
    return (
      <PremiumGateView
        title={t('circlesPage.premiumGate.title')}
        description={t('circlesPage.premiumGate.description')}
        features={t('circlesPage.premiumGate.features', { returnObjects: true }) as string[]}
      />
    );
  }

  const groupedCircles = groupCirclesByTopic();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DesktopShell className="flex flex-col flex-1">
      <CirclesHeader />

      <main className="flex-1 w-full px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-3xl mx-auto">
          <PagePurpose>{t('circlesPage.pagePurpose')}</PagePurpose>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="mb-2 font-display text-[32px] sm:text-4xl tracking-tight text-foreground">{t('circlesPage.title')}</h1>
              <p className="text-muted-foreground">
                {t('circlesPage.conceptSubtitle', 'Real people. Shared experiences. A stronger you.')}
              </p>
            </div>
            <Button
              className="min-h-11 shrink-0 rounded-full bg-forest text-forest-foreground hover:bg-forest/90"
              onClick={() => document.getElementById('circle-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {t('circlesPage.findCircle', 'Find a Circle')}
            </Button>
          </div>

          {/* My Circles. active membership shown prominently at top */}
          <MyCirclesSection
            memberships={memberships}
            circles={circles}
            meetingLinks={meetingLinks}
            loading={loading}
            onLeave={handleLeaveCircle}
          />

          {/* Explainer card */}
          <Card className="mb-6 border-border/50 bg-accent/30">
            <CardContent className="py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-base">🛡</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t('circlesPage.explainer')}
              </p>
            </CardContent>
          </Card>

          {hasRiskFlag && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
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
            <WaitlistInviteBanner
              invite={pendingInvite}
              circles={circles}
              loading={loading}
              onAccept={handleAcceptInvite}
              onDecline={handleDeclineInvite}
            />
          )}

          <CommunityRulesCard />

          {/* Circles Grouped by Topic */}
          <div id="circle-list" className="scroll-mt-24 space-y-8">
            {!loading && circles.length === 0 && (
              <Card className="border-muted bg-muted/30">
                <CardContent className="py-6 text-center space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {loadError ? t('circlesPage.couldNotLoadCircles') : t('circlesPage.noCirclesAvailable')}
                  </p>
                  {loadError && (
                    <button
                      type="button"
                      onClick={() => fetchData()}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {t('circlesPage.tryAgain')}
                    </button>
                  )}
                </CardContent>
              </Card>
            )}
            {groupedCircles.map((group) => {

              const allFull = isTopicFullyBooked(group);
              
              return (
                <div key={group.topic} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl text-foreground">{group.topicLabel}</h2>
                    {allFull && (
                      <Badge variant="secondary" className="text-xs">{t('circlesPage.allSessionsFull')}</Badge>
                    )}
                  </div>

                  {allFull && (
                    <Card className="border-muted bg-muted/30">
                      <CardContent className="py-4">
                        <p className="text-sm text-muted-foreground">
                          {t('circlesPage.allCirclesFullNotice')}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {group.agenda && (
                    <TopicAgendaAccordion agenda={group.agenda} />
                  )}

                  <div className="grid gap-3">
                    {group.circles.map((circle) => (
                      <CircleCard
                        key={circle.id}
                        circle={circle}
                        memberStatus={getMembershipStatus(circle.id)}
                        memberCount={memberCounts[circle.id] || 0}
                        meetingLink={meetingLinks[circle.id] || null}
                        hasRiskFlag={hasRiskFlag}
                        isTopicFull={allFull}
                        loading={loading}
                        reportDialogOpen={reportDialogOpen}
                        reportingCircle={reportingCircle}
                        reportType={reportType}
                        reportNotes={reportNotes}
                        onJoin={() => handleJoinCircle(circle.id)}
                        onLeave={() => handleLeaveCircle(circle.id)}
                        onReportDialogChange={(open) => {
                          setReportDialogOpen(open);
                          if (open) setReportingCircle(circle.id);
                        }}
                        onReportTypeChange={setReportType}
                        onReportNotesChange={setReportNotes}
                        onSubmitReport={handleReport}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-sage-pale p-6 sm:flex-row sm:items-center">
            <Sprout className="h-10 w-10 shrink-0 text-forest" strokeWidth={1.5} aria-hidden="true" />
            <div className="flex-1">
              <h2 className="font-display text-xl text-foreground">{t('circlesPage.togetherTitle', 'Stronger together.')}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t('circlesPage.togetherDescription', 'Different stories, shared in a safe, moderated space.')}</p>
            </div>
          </div>
        </div>
        <div className="max-w-3xl mx-auto">
          <NextStepFooter currentPage="circle" prefer={['check-in', 'journal', 'skill']} />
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
