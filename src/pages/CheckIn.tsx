import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle, CheckCircle2, Sparkles, Clock, ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { EmojiMoodSelector, FeelingTags, StressLevelSelector, PostCheckinSuggestion } from '@/components/checkin';
import { ConsistencyNudge } from '@/components/dashboard';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import { useTranslation } from 'react-i18next';

const CRISIS_KEYWORDS = ['self-harm', 'suicide', 'kill myself', 'end it', "can't go on", 'want to die', 'hurt myself'];

// Calculate consecutive check-in streak
const calculateStreak = (checkIns: { created_at: string }[]): number => {
  if (checkIns.length === 0) return 0;
  
  const dates = checkIns.map(c => new Date(c.created_at).toDateString());
  const uniqueDates = [...new Set(dates)].sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );
  
  if (uniqueDates.length === 0) return 0;
  
  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const current = new Date(uniqueDates[i - 1]);
    const previous = new Date(uniqueDates[i]);
    const diffDays = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
};

// Calculate time until next check-in (midnight local time)
const getTimeUntilNextCheckIn = (): string => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  
  const diffMs = tomorrow.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (diffHours > 0) {
    return `${diffHours}h ${diffMins}m`;
  }
  return `${diffMins} minutes`;
};

export default function CheckIn() {
  usePageMeta(PAGE_META.checkIn);
  const { t } = useTranslation(['dashboard', 'common']);
  
  const [mood, setMood] = useState(5);
  const [stress, setStress] = useState(5);
  const [feelingTags, setFeelingTags] = useState<string[]>([]);
  const [reflection, setReflection] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [weeklyCheckInCount, setWeeklyCheckInCount] = useState(0);
  const [alreadyCheckedIn, setAlreadyCheckedIn] = useState(false);
  const [checkingTodayStatus, setCheckingTodayStatus] = useState(true);
  const [isFirstCheckIn, setIsFirstCheckIn] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { track } = useAnalytics();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();

  // Time-based greeting and prompt
  const getTimeContext = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return {
        greeting: t('dashboard:greeting.morning'),
        prompt: t('dashboard:prompts.morning'),
      };
    } else if (hour >= 18) {
      return {
        greeting: t('dashboard:greeting.evening'),
        prompt: t('dashboard:prompts.evening'),
      };
    }
    return {
      greeting: t('dashboard:greeting.hello'),
      prompt: t('dashboard:prompts.default'),
    };
  };

  // Get daily prompt based on day of week
  const getDailyPrompt = () => {
    const dayOfWeek = new Date().getDay();
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return t(`dashboard:prompts.${days[dayOfWeek]}`);
  };

  const timeContext = getTimeContext();
  const dailyPrompt = getDailyPrompt();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Check if user has already checked in today
  useEffect(() => {
    if (user) {
      const checkTodayStatus = async () => {
        setCheckingTodayStatus(true);
        
        // Get start of today in user's local time
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const { data, error } = await supabase
          .from('check_ins')
          .select('id, created_at')
          .eq('user_id', user.id)
          .gte('created_at', today.toISOString())
          .limit(1);
        
        if (data && data.length > 0) {
          setAlreadyCheckedIn(true);
        }
        
        setCheckingTodayStatus(false);
      };
      
      checkTodayStatus();
    }
  }, [user]);

  // Fetch weekly check-in count for consistency nudge and check if first check-in
  useEffect(() => {
    if (user) {
      const fetchWeeklyCount = async () => {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const { data, error } = await supabase
          .from('check_ins')
          .select('id, created_at')
          .eq('user_id', user.id)
          .gte('created_at', sevenDaysAgo.toISOString());

        if (data) {
          // Count unique days
          const uniqueDays = new Set(
            data.map((c) => new Date(c.created_at).toDateString())
          );
          setWeeklyCheckInCount(uniqueDays.size);
        }
        
        // Check if this is user's first-ever check-in
        const { count } = await supabase
          .from('check_ins')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);
        
        setIsFirstCheckIn(count === 0);
      };
      fetchWeeklyCount();
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!user) return;
    
    setLoading(true);

    const lowerReflection = reflection.toLowerCase();
    const hasCrisisKeywords = CRISIS_KEYWORDS.some((kw) => lowerReflection.includes(kw));
    const hasLowMood = mood <= 3;
    const hasHighStress = stress >= 8;

    try {
      // Validate and sanitize reflection text
      const sanitizedReflection = reflection.trim().slice(0, 200) || null;
      
      // Create check-in with feeling tags
      const { data: checkIn, error: checkInError } = await supabase
        .from('check_ins')
        .insert({
          user_id: user.id,
          mood_int: Math.min(10, Math.max(1, Math.round(mood))),
          stress_int: Math.min(10, Math.max(1, Math.round(stress))),
          reflection_text: sanitizedReflection,
          feeling_tags: feelingTags.slice(0, 10), // Limit number of tags
        })
        .select()
        .single();

      if (checkInError) throw checkInError;

      // Track first check-in for funnel analytics
      if (isFirstCheckIn) {
        track({ eventName: 'first_checkin_completed' });
      }

      // Check achievements after successful check-in
      const { data: allCheckIns } = await supabase
        .from('check_ins')
        .select('created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const hour = new Date().getHours();
      const isMorningCheckin = hour < 8;
      const isEveningCheckin = hour >= 22;

      await checkAndUnlockAchievements({
        checkinCount: (allCheckIns?.length || 0),
        checkinStreak: calculateStreak(allCheckIns || []),
        morningCheckin: isMorningCheckin,
        eveningCheckin: isEveningCheckin,
      });

      // Tier 2: True crisis (keywords detected) - create risk flag
      if (hasCrisisKeywords) {
        let reason = [];
        if (hasLowMood) reason.push(`Low mood: ${mood}/10`);
        if (hasHighStress) reason.push(`High stress: ${stress}/10`);
        reason.push('Crisis keywords detected in reflection');

        await supabase
          .from('risk_flags')
          .insert({
            user_id: user.id,
            checkin_id: checkIn.id,
            reason: reason.join('; ')
          });

        setShowCrisisModal(true);
      } 
      // Tier 1: Elevated concern (high stress/low mood without keywords)
      else if (hasLowMood || hasHighStress) {
        setShowSupportModal(true);
        setCompleted(true);
      } 
      // Normal completion
      else {
        setCompleted(true);
        toast({
          title: t('dashboard:checkIn.toastComplete'),
          description: t('dashboard:checkIn.toastCompleteDesc'),
        });
      }
    } catch (error: any) {
      toast({
        title: t('common:errors.generic'),
        description: error.message || t('common:errors.generic'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || checkingTodayStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t('common:actions.loading')}</div>
      </div>
    );
  }

  // Show "already checked in" screen
  if (alreadyCheckedIn && !completed) {
    return (
      <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
        <div className="max-w-md mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('common:nav.back')}
          </Button>
          <Card className="w-full text-center animate-scale-in">
            <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">{t('dashboard:checkIn.alreadyCheckedIn')}</h2>
            <p className="text-muted-foreground mb-2">
              {t('dashboard:checkIn.alreadyCheckedInDesc')}
            </p>
            <p className="text-sm text-primary font-medium mb-6">
              {t('dashboard:checkIn.nextCheckIn', { time: getTimeUntilNextCheckIn() })}
            </p>
            
            {/* Consistency nudge */}
            {weeklyCheckInCount > 0 && (
              <div className="mb-6">
                <ConsistencyNudge checkInCount={weeklyCheckInCount} />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <Link to="/tracks">
                <Button variant="hero" className="w-full">
                  {t('dashboard:suggestions.exploreTracks')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="w-full">
                  {t('common:nav.dashboard')}
                </Button>
              </Link>
            </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (completed && !showSupportModal) {
    const needsSuggestions = mood <= 5 || stress >= 6;
    
    return (
      <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
        <div className="max-w-md mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('common:nav.back')}
          </Button>
          <Card className="w-full text-center animate-scale-in">
            <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">{t('dashboard:checkIn.checkInComplete')}</h2>
            <p className="text-muted-foreground mb-4">
              {t('dashboard:checkIn.checkInCompleteDesc')}
            </p>
            
            {/* Consistency nudge on completion */}
            {weeklyCheckInCount > 0 && (
              <div className="mb-6">
                <ConsistencyNudge checkInCount={weeklyCheckInCount + 1} />
              </div>
            )}

            {/* Smart suggestions based on mood/stress */}
            {needsSuggestions && (
              <div className="mb-6 text-left">
                <PostCheckinSuggestion
                  mood={mood}
                  stress={stress}
                  feelingTags={feelingTags}
                  onDismiss={() => navigate('/dashboard')}
                />
              </div>
            )}

            {!needsSuggestions && (
              <div className="flex flex-col gap-3">
                <Link to="/tracks">
                  <Button variant="hero" className="w-full">
                    {t('dashboard:suggestions.exploreTracks')}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" className="w-full">
                    {t('common:nav.dashboard')}
                  </Button>
                </Link>
              </div>
            )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 pb-24 md:pb-8">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('common:nav.back')}
          </Button>
        </div>
        
        <Link to="/dashboard" className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </Link>

        <Card className="animate-scale-in">
          <CardHeader className="text-center">
            <CardTitle>{timeContext.greeting}</CardTitle>
            <CardDescription>
              {timeContext.prompt}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Emoji Mood Selector */}
            <EmojiMoodSelector
              value={mood}
              onChange={setMood}
            />

            {/* Stress Level Selector */}
            <StressLevelSelector
              value={stress}
              onChange={setStress}
            />

            {/* Feeling Tags */}
            <FeelingTags
              selected={feelingTags}
              onChange={setFeelingTags}
            />

            {/* Reflection */}
            <div className="space-y-3">
              <Label className="text-base">{dailyPrompt}</Label>
              <div className="p-3 bg-accent/50 rounded-lg text-xs text-accent-foreground flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                {t('dashboard:checkIn.privacyNotice')}
              </div>
              <Textarea
                placeholder={t('dashboard:checkIn.reflectionPlaceholder')}
                value={reflection}
                onChange={(e) => setReflection(e.target.value.slice(0, 200))}
                className="resize-none"
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {reflection.length}/200 {t('dashboard:checkIn.characters', { current: reflection.length, max: 200 }).split('/')[1]?.trim() || 'characters'}
              </p>
            </div>

            <Button 
              variant="hero" 
              className="w-full" 
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? t('dashboard:checkIn.saving') : t('dashboard:checkIn.complete')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Support Modal - For elevated stress/low mood without crisis keywords */}
      <Dialog open={showSupportModal} onOpenChange={setShowSupportModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              {t('dashboard:supportModal.title')}
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground">
              {t('dashboard:supportModal.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {/* Talk to Thera - Primary option */}
            <Link to="/support-chat" className="block">
              <Button variant="hero" className="w-full justify-start h-auto py-3 px-4 gap-3">
                <MessageCircle className="h-5 w-5 shrink-0" />
                <div className="text-left">
                  <div className="font-semibold">{t('dashboard:supportModal.talkToThera')}</div>
                  <div className="text-xs opacity-80 font-normal">{t('dashboard:supportModal.talkToTheraDesc')}</div>
                </div>
              </Button>
            </Link>
            <Link to="/tracks" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-3 px-4">
                <div className="text-left">
                  <div className="font-semibold">{t('dashboard:supportModal.exploreTracks')}</div>
                  <div className="text-xs text-muted-foreground font-normal">{t('dashboard:supportModal.exploreTracksDesc')}</div>
                </div>
              </Button>
            </Link>
            <Link to="/get-help" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-3 px-4">
                <div className="text-left">
                  <div className="font-semibold">{t('dashboard:supportModal.talkToSomeone')}</div>
                  <div className="text-xs text-muted-foreground font-normal">{t('dashboard:supportModal.talkToSomeoneDesc')}</div>
                </div>
              </Button>
            </Link>
            <Link to="/dashboard" className="block">
              <Button variant="ghost" className="w-full">
                {t('dashboard:supportModal.continueDashboard')}
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Crisis Modal - For true crisis with keywords */}
      <Dialog open={showCrisisModal} onOpenChange={(open) => {
        if (!open) {
          navigate('/get-help');
        }
        setShowCrisisModal(open);
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              {t('dashboard:crisisModal.title')}
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground space-y-4">
              <p>{t('dashboard:crisisModal.description')}</p>
              <p>{t('dashboard:crisisModal.recommendation')}</p>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Link to="/get-help" className="block">
              <Button variant="destructive" className="w-full">
                {t('dashboard:crisisModal.crisisResources')}
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setShowCrisisModal(false);
                navigate('/get-help');
              }}
            >
              {t('dashboard:crisisModal.close')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        achievement={newlyUnlocked}
        onClose={dismissNewlyUnlocked}
      />
    </div>
  );
}