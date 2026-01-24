import { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Users, CheckCircle2, AlertTriangle, LogOut, User, MessageCircle, Lock, Crown } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useSubscription } from '@/hooks/useSubscription';

import { TrendChart, ContinueTrackCard, TrackRecommendations, generateRecommendations, FavoritesSection, WeeklyProgressSummary, PatternInsights, UpcomingCircleSession, FocusAreas, AIInsightsPanel } from '@/components/dashboard';
import { useUserContext } from '@/hooks/useUserContext';
import { DailySkillSuggestion } from '@/components/skills';
import { WeeklyCheckinPrompt } from '@/components/outcomes';
import { AchievementsList } from '@/components/achievements/AchievementsList';
import { AssessmentCard } from '@/components/assessments';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { LanguageSelector } from '@/components/LanguageSelector';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { ReferralBanner } from '@/components/referral/ReferralBanner';
import { TherapistConnectionBanner, TherapistAssignmentsCard } from '@/components/therapist';
import { TherapistChatWidget } from '@/components/client';
import { SubscriptionCard, TrialBanner, TrialExpiredModal, SmartUpgradePrompt } from '@/components/subscription';
import { MessageNotificationBell } from '@/components/notifications';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
}

interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface Module {
  id: string;
  track_id: string;
  title: string;
  order_index: number;
}

interface TrackProgress {
  track_id: string;
  is_active: boolean;
}

interface Completion {
  module_id: string;
  completed_at?: string | null;
}

export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const { isPremium, loading: subscriptionLoading } = useSubscription();
  const userContext = useUserContext();
  const navigate = useNavigate();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [previousWeekCheckIns, setPreviousWeekCheckIns] = useState<CheckIn[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [activeTrackProgress, setActiveTrackProgress] = useState<TrackProgress | null>(null);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [todayCheckedIn, setTodayCheckedIn] = useState(false);
  const [lastCheckInDaysAgo, setLastCheckInDaysAgo] = useState<number | null>(null);
  const [modulesCompletedThisWeek, setModulesCompletedThisWeek] = useState(0);
  const [modulesCompletedLastWeek, setModulesCompletedLastWeek] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && profile && !profile.onboarding_completed) {
      navigate('/onboarding');
      return;
    }
  }, [user, profile, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    // Fetch last 7 days of check-ins
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: checkInData } = await supabase
      .from('check_ins')
      .select('*')
      .eq('user_id', user!.id)
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    if (checkInData) {
      setCheckIns(checkInData);
      // Check if checked in today
      const today = new Date().toDateString();
      const todayCheckIn = checkInData.find(
        (c) => new Date(c.created_at).toDateString() === today
      );
      setTodayCheckedIn(!!todayCheckIn);
      
      // Calculate days since last check-in
      if (checkInData.length > 0 && !todayCheckIn) {
        const lastCheckIn = checkInData[checkInData.length - 1];
        const daysSince = Math.floor(
          (Date.now() - new Date(lastCheckIn.created_at).getTime()) / (1000 * 60 * 60 * 24)
        );
        setLastCheckInDaysAgo(daysSince);
      } else {
        setLastCheckInDaysAgo(null);
      }
    }

    // Fetch previous week check-ins for comparison
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    
    const { data: prevWeekData } = await supabase
      .from('check_ins')
      .select('*')
      .eq('user_id', user!.id)
      .gte('created_at', fourteenDaysAgo.toISOString())
      .lt('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    if (prevWeekData) {
      setPreviousWeekCheckIns(prevWeekData);
    }

    // Fetch tracks
    const { data: trackData } = await supabase
      .from('tracks')
      .select('*')
      .order('name');

    if (trackData) {
      setTracks(trackData);
    }

    // Fetch modules
    const { data: moduleData } = await supabase
      .from('modules')
      .select('id, track_id, title, order_index')
      .eq('status', 'published')
      .order('order_index');

    if (moduleData) {
      setModules(moduleData);
    }

    // Fetch user's completions
    const { data: completionData } = await supabase
      .from('module_completions')
      .select('module_id, completed_at')
      .eq('user_id', user!.id);

    if (completionData) {
      setCompletions(completionData);
      
      // Calculate weekly module completions
      const sevenDaysAgoDate = new Date();
      sevenDaysAgoDate.setDate(sevenDaysAgoDate.getDate() - 7);
      const fourteenDaysAgoDate = new Date();
      fourteenDaysAgoDate.setDate(fourteenDaysAgoDate.getDate() - 14);
      
      const thisWeekCompletions = completionData.filter(c => 
        c.completed_at && new Date(c.completed_at) >= sevenDaysAgoDate
      ).length;
      
      const lastWeekCompletions = completionData.filter(c => 
        c.completed_at && 
        new Date(c.completed_at) >= fourteenDaysAgoDate && 
        new Date(c.completed_at) < sevenDaysAgoDate
      ).length;
      
      setModulesCompletedThisWeek(thisWeekCompletions);
      setModulesCompletedLastWeek(lastWeekCompletions);
    }

    // Fetch active track progress
    const { data: progressData } = await supabase
      .from('user_track_progress')
      .select('track_id, is_active')
      .eq('user_id', user!.id)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    if (progressData) {
      setActiveTrackProgress(progressData);
    }

    // Check for active risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('id')
      .eq('user_id', user!.id)
      .eq('resolved', false)
      .limit(1);

    setHasRiskFlag(flagData && flagData.length > 0);
  };

  // Calculate active track info for "Continue" card
  const activeTrackInfo = useMemo(() => {
    if (!activeTrackProgress) return null;

    const track = tracks.find((t) => t.id === activeTrackProgress.track_id);
    if (!track) return null;

    const trackModules = modules
      .filter((m) => m.track_id === track.id)
      .sort((a, b) => a.order_index - b.order_index);

    if (trackModules.length === 0) return null;

    const completedModuleIds = new Set(completions.map((c) => c.module_id));
    const completedCount = trackModules.filter((m) => completedModuleIds.has(m.id)).length;
    
    // Only show continue card if user has completed at least one module
    if (completedCount === 0) return null;
    
    const nextModule = trackModules.find((m) => !completedModuleIds.has(m.id));

    // If all completed, don't show continue card
    if (!nextModule) return null;

    const currentIndex = trackModules.findIndex((m) => m.id === nextModule.id) + 1;
    const progress = Math.round((completedCount / trackModules.length) * 100);

    return {
      trackName: track.name,
      trackId: track.id,
      currentModuleTitle: nextModule.title,
      currentModuleIndex: currentIndex,
      currentModuleId: nextModule.id,
      totalModules: trackModules.length,
      progress,
    };
  }, [activeTrackProgress, tracks, modules, completions]);

  // Calculate recommendations based on check-in data and onboarding goals
  const recommendations = useMemo(() => {
    if (tracks.length === 0) return [];

    const avgMood = checkIns.length > 0 
      ? checkIns.reduce((acc, c) => acc + c.mood_int, 0) / checkIns.length 
      : 5;
    const avgStress = checkIns.length > 0 
      ? checkIns.reduce((acc, c) => acc + c.stress_int, 0) / checkIns.length 
      : 5;

    // Get completed tracks from userContext
    const completedTracks = userContext.completedTracks.map(name => {
      const track = tracks.find(t => t.name === name);
      return track ? { trackId: track.id, trackName: track.name } : null;
    }).filter(Boolean) as { trackId: string; trackName: string }[];

    return generateRecommendations(avgMood, avgStress, tracks, {
      recentCheckIns: checkIns,
      completedTracks,
      moodTrend: userContext.moodTrend,
      onboardingGoals: profile?.onboarding_goals || [],
    });
  }, [checkIns, tracks, userContext.completedTracks, userContext.moodTrend, profile?.onboarding_goals]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (authLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{tCommon('actions.loading')}</div>
      </div>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('greeting.morning');
    if (hour < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20 md:pb-0">
      {/* Trial Expired Modal */}
      <TrialExpiredModal />
      
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span className="hidden md:inline text-xl font-bold text-foreground">THERALINK</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/tracks" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {tCommon('nav.tracks')}
            </Link>
            <Link to="/circles" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {tCommon('nav.circles')}
            </Link>
            <Link to="/skill-library" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {tCommon('nav.skills')}
            </Link>
            <Link to="/therapists" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Find a Therapist
            </Link>
            <Link to="/get-help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {tCommon('nav.getHelp')}
            </Link>
            {(userRole === 'therapist' || userRole === 'admin') && (
              <Link to="/therapist" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Therapist Portal
              </Link>
            )}
            {(userRole === 'moderator' || userRole === 'admin') && (
              <Link to="/moderator" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Moderation
              </Link>
            )}
            {userRole === 'admin' && (
              <Link to="/admin" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Admin
              </Link>
            )}
            {(userRole === 'admin' || profile?.organization_id) && (
              <Link to="/enterprise" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Enterprise
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <LanguageSelector />
            </div>
            <MessageNotificationBell />
            <Link to="/profile">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleSignOut} className="hidden md:flex">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Trial Banner - Below header */}
      <TrialBanner />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Risk Flag Warning */}
        {hasRiskFlag && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-destructive">{t('riskWarning.title')}</p>
              <p className="text-sm text-destructive/80">
                {t('riskWarning.message')}{' '}
                <Link to="/get-help" className="underline">{tCommon('nav.getHelp')}</Link>
              </p>
            </div>
          </div>
        )}

        {/* Therapist Connection Banner - Show pending invites */}
        {user && (
          <div className="mb-6">
            <TherapistConnectionBanner userId={user.id} />
          </div>
        )}

        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
            {greeting()}{profile.nickname ? `, ${profile.nickname}` : ''}
          </h1>
          <p className="text-muted-foreground">
            {todayCheckedIn 
              ? t('status.checkedIn')
              : t('status.notCheckedIn')
            }
          </p>
        </div>

        {/* Consistency Nudge */}
        {!todayCheckedIn && lastCheckInDaysAgo !== null && lastCheckInDaysAgo >= 2 && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-lg flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-foreground">
                {tCommon('time.daysAgo', { count: lastCheckInDaysAgo })}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('checkIn.description')}
              </p>
            </div>
            <Link to="/check-in">
              <Button variant="hero" size="sm">{t('checkIn.button')}</Button>
            </Link>
          </div>
        )}

        {/* Continue Where You Left Off - Full Width (Premium only) */}
        {isPremium && activeTrackInfo && !hasRiskFlag && (
          <div className="mb-6">
            <ContinueTrackCard {...activeTrackInfo} />
          </div>
        )}

        {/* Premium Upgrade Banner for Free Users */}
        {!isPremium && (
          <div className="mb-6">
            <Card className="border-2 border-accent/50 bg-gradient-to-r from-accent/10 to-primary/10">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                      <Crown className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Upgrade to Premium</h3>
                      <p className="text-sm text-muted-foreground">
                        Unlock guided tracks, peer circles, AI insights, and more.
                      </p>
                    </div>
                  </div>
                  <Link to="/profile" className="w-full sm:w-auto">
                    <Button variant="hero" className="w-full sm:w-auto">
                      <Crown className="w-4 h-4 mr-2" />
                      View Plans
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Talk It Through - AI Support */}
        {!hasRiskFlag && (
          <div className="mb-6">
            <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/30">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{t('aiSupport.title')}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t('aiSupport.description')}
                      </p>
                    </div>
                  </div>
                  <Link to="/support-chat" className="w-full sm:w-auto">
                    <Button variant="hero" className="w-full sm:w-auto">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {t('aiSupport.button')}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Referral Banner */}
        <div className="mb-6">
          <ReferralBanner />
        </div>

        {/* Therapist Assignments Card - Show pending assignments */}
        {user && (
          <div className="mb-6">
            <TherapistAssignmentsCard userId={user.id} />
          </div>
        )}

        {/* Therapist Chat Widget - Show if client has therapist connection */}
        <div className="mb-6">
          <TherapistChatWidget />
        </div>

        {/* Secondary engagement row */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <AssessmentCard />
          <DailySkillSuggestion />
          {isPremium && <UpcomingCircleSession />}
        </div>

        {/* Favorites Section */}
        <div className="mb-6">
          <FavoritesSection />
        </div>

        {/* Weekly Outcome Check-in Prompt */}
        <WeeklyCheckinPrompt />

        {/* Weekly Summary, Focus Areas & AI Insights */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <WeeklyProgressSummary 
            checkIns={checkIns}
            previousWeekCheckIns={previousWeekCheckIns}
            modulesCompletedThisWeek={modulesCompletedThisWeek}
            modulesCompletedLastWeek={modulesCompletedLastWeek}
          />
          <FocusAreas userContext={userContext} />
          <div className="space-y-4">
            {isPremium ? (
              <AIInsightsPanel maxInsights={3} />
            ) : (
              <Card className="relative overflow-hidden">
                <div className="blur-sm pointer-events-none opacity-60">
                  <CardHeader>
                    <CardTitle className="text-sm">AI Insights</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                  <div className="text-center p-4">
                    <Lock className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">Premium Feature</p>
                    <Link to="/profile">
                      <Button size="sm" variant="hero" className="mt-2">
                        Upgrade
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Daily Check-in Card */}
          <Card className={`border-2 transition-colors ${
            todayCheckedIn ? 'border-success/30 bg-success/5' : 'border-primary/30 bg-primary/5'
          }`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className={`h-5 w-5 ${todayCheckedIn ? 'text-success' : 'text-primary'}`} />
                {t('checkIn.title')}
              </CardTitle>
              <CardDescription>
                {todayCheckedIn 
                  ? t('status.checkedIn')
                  : t('checkIn.description')
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/check-in">
                <Button 
                  variant={todayCheckedIn ? 'outline' : 'hero'} 
                  className="w-full"
                  disabled={hasRiskFlag}
                >
                  {todayCheckedIn ? t('checkIn.button') : t('checkIn.button')}
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* 7-Day Trend Chart */}
          <div className="md:col-span-1 lg:col-span-2">
            <TrendChart 
              checkIns={checkIns} 
              previousWeekCheckIns={previousWeekCheckIns}
            />
          </div>

          {/* Guided Tracks Card */}
          <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                {t('tracks.title')}
                {!isPremium && <Lock className="h-4 w-4 text-muted-foreground" />}
              </CardTitle>
              <CardDescription>{t('tracks.recommended')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isPremium ? (
                <>
                  {/* Smart Recommendations */}
                  {recommendations.length > 0 && (
                    <TrackRecommendations recommendations={recommendations} />
                  )}

                  {/* Fallback if no recommendations */}
                  {recommendations.length === 0 && (
                    <div className="space-y-2 mb-4">
                      {tracks.slice(0, 2).map((track) => (
                        <div key={track.id} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          <span className="text-foreground">{track.name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <Link to="/tracks">
                    <Button variant="soft" className="w-full" disabled={hasRiskFlag}>
                      {t('tracks.viewAll')}
                    </Button>
                  </Link>
                </>
              ) : (
                <div className="text-center py-2">
                  <p className="text-sm text-muted-foreground mb-3">
                    Unlock structured learning paths designed by mental health experts.
                  </p>
                  <Link to="/profile">
                    <Button variant="hero" size="sm">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade to Access
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Peer Circles Card */}
          <Card className={`md:col-span-2 lg:col-span-2 ${!isPremium ? 'relative overflow-hidden' : ''}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                {t('circles.title')}
                {!isPremium && <Lock className="h-4 w-4 text-muted-foreground" />}
              </CardTitle>
              <CardDescription>{t('circles.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              {isPremium ? (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('circles.description')}
                  </p>
                  <Link to="/circles">
                    <Button variant="soft" className="w-full sm:w-auto" disabled={hasRiskFlag}>
                      {t('circles.viewAll')}
                    </Button>
                  </Link>
                </>
              ) : (
                <div className="text-center py-2">
                  <p className="text-sm text-muted-foreground mb-3">
                    Join moderated peer support groups on topics like anxiety, burnout, and relationships.
                  </p>
                  <Link to="/profile">
                    <Button variant="hero" size="sm">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade to Access
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Achievements Section */}
          <div className="md:col-span-2 lg:col-span-3">
            <AchievementsList showAll={false} maxItems={6} />
          </div>
        </div>
      </main>

      <MobileBottomNav />
      <EmergencyRegulationButton />
    </div>
  );
}
