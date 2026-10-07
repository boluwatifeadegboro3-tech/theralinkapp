import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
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
  const [loading, setLoading] = useState(false);
  const [userTimezone, setUserTimezone] = useState<string>('UTC');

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
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    if (profile?.timezone) {
      setUserTimezone(profile.timezone);
    } else {
      setUserTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [profile]);

  const fetchData = async () => {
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
        supabase
          .from('circles_public')
          .select('id, title, topic, description, timezone, schedule_text, max_size, agenda_template_id, circle_label, day_of_week, start_time')
          .order('topic')
          .order('circle_label'),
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
        supabase.from('risk_flags').select('id').eq('user_id', user!.id).eq('resolved', false).limit(1),
      ]);

      if (circleData) setCircles(circleData as Circle[]);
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
      toast({
        title: t('circlesPage.toasts.couldNotLoadTitle'),
        description: t('circlesPage.toasts.couldNotLoadDesc'),
        variant: 'destructive',
      });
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

    const currentCount = memberCounts[circleId] || 0;
    const isFull = currentCount >= circle.max_size;

    if (isFull) {
      setLoading(true);
      try {
        const { error } = await supabase
          .from('circle_members')
          .insert({
            circle_id: circleId,
            user_id: user.id,
            status: 'waitlist'
          });

        if (error) throw error;

        await fetchData();
        
        toast({
          title: t('circlesPage.toasts.onWaitlistTitle'),
          description: t('circlesPage.toasts.onWaitlistDesc'),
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
      return;
    }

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
      const { data: existingMembership } = await supabase
        .from('circle_members')
        .select('id, status')
        .eq('circle_id', circleId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingMembership) {
        if (existingMembership.status === 'active') {
          setLoading(false);
          toast({
            title: t('circlesPage.toasts.alreadyMemberTitle'),
            description: t('circlesPage.toasts.alreadyMemberDesc'),
          });
          return;
        }
        
        const { error } = await supabase
          .from('circle_members')
          .update({ status: 'active' })
          .eq('id', existingMembership.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('circle_members')
          .insert({
            circle_id: circleId,
            user_id: user.id,
            status: 'active'
          });

        if (error) throw error;
      }

      await fetchData();

      // Check achievements for circle join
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
    const { data: waitlistMembers } = await supabase
      .from('circle_members')
      .select('*')
      .eq('circle_id', circleId)
      .eq('status', 'waitlist')
      .order('joined_at', { ascending: true })
      .limit(1);

    if (waitlistMembers && waitlistMembers.length > 0) {
      const nextUser = waitlistMembers[0];
      
      await supabase
        .from('circle_waitlist_invites')
        .insert({
          circle_id: circleId,
          user_id: nextUser.user_id,
          status: 'pending'
        });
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
      await supabase
        .from('circle_waitlist_invites')
        .update({ status: 'accepted' })
        .eq('id', pendingInvite.id);

      await supabase
        .from('circle_members')
        .update({ status: 'active' })
        .eq('circle_id', pendingInvite.circle_id)
        .eq('user_id', user.id);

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
        <div className="max-w-3xl mx-auto lg:mx-0">
          <PagePurpose>{t('circlesPage.pagePurpose')}</PagePurpose>
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{t('circlesPage.title')}</h1>
            <p className="text-muted-foreground">
              {t('circlesPage.subtitle')}
            </p>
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
          <div className="space-y-8">
            {!loading && circles.length === 0 && (
              <Card className="border-muted bg-muted/30">
                <CardContent className="py-6 text-center space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {t('circlesPage.couldNotLoadCircles')}
                  </p>
                  <button
                    type="button"
                    onClick={() => fetchData()}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {t('circlesPage.tryAgain')}
                  </button>
                </CardContent>
              </Card>
            )}
            {groupedCircles.map((group) => {

              const allFull = isTopicFullyBooked(group);
              
              return (
                <div key={group.topic} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-foreground">{group.topicLabel}</h2>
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
                        hasActiveCircle={hasActiveCircle()}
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
        </div>
        <div className="max-w-3xl mx-auto lg:mx-0">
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
