import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle, CheckCircle2, Sparkles, Clock } from 'lucide-react';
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

// Rotating daily prompts
const DAILY_PROMPTS: Record<number, string> = {
  0: "What's one thing you'd like to let go of before the new week?",
  1: "What's one small thing you'd like to accomplish this week?",
  2: "What's been on your mind lately?",
  3: "What's something that brought you a moment of peace recently?",
  4: "How are you feeling about the week so far?",
  5: "What's one thing you're looking forward to?",
  6: "How did you take care of yourself this week?",
};

// Time-based prompts
const getTimeBasedPrompt = () => {
  const hour = new Date().getHours();
  if (hour < 12) {
    return {
      greeting: "Good morning",
      prompt: "How are you feeling as you start your day?",
    };
  } else if (hour >= 18) {
    return {
      greeting: "Good evening",
      prompt: "How was your day overall?",
    };
  }
  return {
    greeting: "Hello",
    prompt: "How are you feeling right now?",
  };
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

  const timeContext = getTimeBasedPrompt();
  const dayOfWeek = new Date().getDay();
  const dailyPrompt = DAILY_PROMPTS[dayOfWeek];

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
          title: 'Check-in complete',
          description: 'Great job taking time to reflect today.',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || checkingTodayStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Show "already checked in" screen
  if (alreadyCheckedIn && !completed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center animate-scale-in">
          <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">You've already checked in today</h2>
            <p className="text-muted-foreground mb-2">
              Great job taking time for yourself! Come back tomorrow for your next check-in.
            </p>
            <p className="text-sm text-primary font-medium mb-6">
              Next check-in available in {getTimeUntilNextCheckIn()}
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
                  Explore Guided Tracks
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="w-full">
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (completed && !showSupportModal) {
    const needsSuggestions = mood <= 5 || stress >= 6;
    
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center animate-scale-in">
          <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Check-in Complete!</h2>
            <p className="text-muted-foreground mb-4">
              Great job taking time to reflect today. Consistency builds self-awareness.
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
                    Continue to Guided Tracks
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" className="w-full">
                    Back to Dashboard
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 pb-24 md:pb-8">
      <div className="max-w-lg mx-auto">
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
              label="How is your mood?"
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
                Please do not include names, addresses, or identifying details.
              </div>
              <Textarea
                placeholder="Take a moment to reflect..."
                value={reflection}
                onChange={(e) => setReflection(e.target.value.slice(0, 200))}
                className="resize-none"
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {reflection.length}/200 characters
              </p>
            </div>

            <Button 
              variant="hero" 
              className="w-full" 
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Complete Check-in'}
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
              We noticed you're going through a tough time
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground">
              High stress and low mood are signals worth paying attention to. Here are some ways we can help:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Link to="/tracks" className="block">
              <Button variant="hero" className="w-full justify-start h-auto py-3 px-4">
                <div className="text-left">
                  <div className="font-semibold">Explore Guided Tracks</div>
                  <div className="text-xs opacity-80 font-normal">Learn practical skills for managing stress and mood</div>
                </div>
              </Button>
            </Link>
            <Link to="/get-help" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-3 px-4">
                <div className="text-left">
                  <div className="font-semibold">Talk to Someone – Get Help</div>
                  <div className="text-xs text-muted-foreground font-normal">Connect with crisis support if you need it</div>
                </div>
              </Button>
            </Link>
            <Link to="/dashboard" className="block">
              <Button variant="ghost" className="w-full">
                Continue to Dashboard
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Crisis Modal - For true crisis (keywords detected) */}
      <Dialog open={showCrisisModal} onOpenChange={setShowCrisisModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              We're concerned about you
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground">
              Based on your check-in, it seems like you might be going through a difficult time. 
              Your safety is our priority.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We've temporarily limited some features to prioritize your safety. 
              Please reach out to professional support services.
            </p>
            <div className="flex flex-col gap-3">
              <Link to="/get-help">
                <Button variant="safety" className="w-full">
                  <AlertTriangle className="h-4 w-4" />
                  Get Help Now
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="w-full">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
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
