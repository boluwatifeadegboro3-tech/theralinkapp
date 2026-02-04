import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Target, Settings, ArrowRight, TrendingUp, TrendingDown, Minus, Sparkles, ChevronDown, ChevronUp, Loader2, Lightbulb, Calendar, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FeatureInfo } from '@/components/ui/feature-info';
import { UserContext, getGoalLabel } from '@/hooks/useUserContext';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface FocusAreasProps {
  userContext: UserContext;
}

interface WeeklyStats {
  checkInCount: number;
  prevWeekCount: number;
  skillPracticeCount: number;
  completedModules: number;
}

interface AIInsight {
  observation: string;
  suggestion: string;
}

export function FocusAreas({ userContext }: FocusAreasProps) {
  const { t } = useTranslation('dashboard');
  const { primaryGoals, primaryStruggles, moodTrend, recommendedFocus, strengthAreas } = userContext;
  const { user } = useAuth();
  const [showInsights, setShowInsights] = useState(false);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [aiInsight, setAIInsight] = useState<AIInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    if (user) {
      fetchWeeklyStats();
    }
  }, [user]);

  const fetchWeeklyStats = async () => {
    if (!user) return;

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    try {
      // Current week check-ins
      const { data: checkIns } = await supabase
        .from('check_ins')
        .select('id, created_at')
        .eq('user_id', user.id)
        .gte('created_at', weekAgo.toISOString());

      // Previous week check-ins
      const { data: prevCheckIns } = await supabase
        .from('check_ins')
        .select('id')
        .eq('user_id', user.id)
        .gte('created_at', twoWeeksAgo.toISOString())
        .lt('created_at', weekAgo.toISOString());

      // Skill practices this week
      const { data: practices } = await supabase
        .from('skill_practice_log')
        .select('id')
        .eq('user_id', user.id)
        .gte('practiced_at', weekAgo.toISOString());

      // Module completions this week
      const { data: completions } = await supabase
        .from('module_completions')
        .select('id')
        .eq('user_id', user.id)
        .gte('completed_at', weekAgo.toISOString());

      // Count unique days for check-ins
      const uniqueDays = new Set(
        (checkIns || []).map(c => new Date(c.created_at).toDateString())
      );
      const prevUniqueDays = new Set(
        (prevCheckIns || []).map(() => 1)
      );

      setWeeklyStats({
        checkInCount: uniqueDays.size,
        prevWeekCount: prevCheckIns?.length || 0,
        skillPracticeCount: practices?.length || 0,
        completedModules: completions?.length || 0,
      });
    } catch (error) {
      console.error('Error fetching weekly stats:', error);
    }
  };

  const generateAIInsight = async () => {
    if (!user || loadingInsight) return;
    
    setLoadingInsight(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-focus-insight', {
        body: {
          goals: primaryGoals,
          struggles: primaryStruggles,
          moodTrend,
          weeklyStats,
        }
      });

      if (data && !error) {
        setAIInsight(data);
      } else {
        // Fallback insight based on data
        const insight = generateLocalInsight();
        setAIInsight(insight);
      }
    } catch (error) {
      // Fallback to local generation
      const insight = generateLocalInsight();
      setAIInsight(insight);
    } finally {
      setLoadingInsight(false);
    }
  };

  const generateLocalInsight = (): AIInsight => {
    // Generate insight based on available data
    if (weeklyStats && weeklyStats.checkInCount > weeklyStats.prevWeekCount) {
      return {
        observation: `You've checked in ${weeklyStats.checkInCount} times this week—that's more than last week!`,
        suggestion: "Consistency is building. Try adding a skill practice to your routine.",
      };
    }
    
    if (moodTrend === 'improving') {
      return {
        observation: "Your mood has been trending upward recently.",
        suggestion: "Keep doing what's working. Consider journaling what's helping.",
      };
    }
    
    if (moodTrend === 'declining') {
      return {
        observation: "Your mood has dipped recently—this is a good time for extra self-care.",
        suggestion: "Try a quick regulation exercise or reach out for support.",
      };
    }

    if (primaryGoals.length > 0) {
      return {
        observation: `You're focused on ${getGoalLabel(primaryGoals[0]).toLowerCase()}.`,
        suggestion: "Small daily actions add up. What's one thing you can do today?",
      };
    }

    return {
      observation: "You're building awareness through regular check-ins.",
      suggestion: "Set a goal to give your practice more direction.",
    };
  };

  // Don't show if no goals or struggles detected
  if (primaryGoals.length === 0 && primaryStruggles.length === 0) {
    return (
      <Card className="border-dashed">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Your Focus Areas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            We don't know what you're working on yet. Set your goals to get personalized recommendations.
          </p>
          <Link to="/profile">
            <Button variant="outline" size="sm" className="w-full">
              <Settings className="h-4 w-4 mr-2" />
              Set Your Goals
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const TrendIcon = moodTrend === 'improving' 
    ? TrendingUp 
    : moodTrend === 'declining' 
      ? TrendingDown 
      : Minus;

  const trendColor = moodTrend === 'improving'
    ? 'text-green-600 dark:text-green-400'
    : moodTrend === 'declining'
      ? 'text-orange-600 dark:text-orange-400'
      : 'text-muted-foreground';

  const trendLabel = moodTrend === 'improving'
    ? 'Mood improving'
    : moodTrend === 'declining'
      ? 'Needs attention'
      : 'Mood stable';

  // Combine goals and detected struggles, removing duplicates
  const allAreas = [...new Set([
    ...primaryGoals.map(g => getGoalLabel(g)),
    ...primaryStruggles,
  ])].slice(0, 4);

  // Calculate weekly progress percentage (out of 7 days)
  const weeklyProgress = weeklyStats ? Math.min(100, (weeklyStats.checkInCount / 7) * 100) : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Your Focus Areas
            <FeatureInfo info={t('featureInfo.focusAreas')} />
          </CardTitle>
          <Link to="/profile" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            Edit
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Focus Areas */}
        <div className="flex flex-wrap gap-2">
          {allAreas.map(area => (
            <Badge key={area} variant="secondary" className="text-xs">
              {area}
            </Badge>
          ))}
        </div>

        {/* Weekly Progress */}
        {weeklyStats && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Weekly check-ins
              </span>
              <span className="font-medium text-foreground">
                {weeklyStats.checkInCount}/7 days
              </span>
            </div>
            <Progress value={weeklyProgress} className="h-2" />
            {weeklyStats.checkInCount > weeklyStats.prevWeekCount && (
              <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Up from last week
              </p>
            )}
          </div>
        )}

        {/* Current Trend & Strength */}
        <div className="flex items-center justify-between text-sm">
          <div className={cn("flex items-center gap-1.5", trendColor)}>
            <TrendIcon className="h-4 w-4" />
            <span>{trendLabel}</span>
          </div>
          {strengthAreas.length > 0 && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Zap className="h-3 w-3 text-primary" />
              {strengthAreas[0]}
            </span>
          )}
        </div>

        {/* Expandable Insights Section */}
        <div className="pt-2 border-t border-border">
          <button
            onClick={() => {
              setShowInsights(!showInsights);
              if (!showInsights && !aiInsight) {
                generateAIInsight();
              }
            }}
            className="w-full flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" />
              Personalized insights
            </span>
            {showInsights ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          <AnimatePresence>
            {showInsights && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 space-y-3">
                  {loadingInsight ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    </div>
                  ) : aiInsight ? (
                    <div className="space-y-3">
                      <div className="p-3 bg-accent/50 rounded-lg">
                        <p className="text-sm text-foreground">{aiInsight.observation}</p>
                      </div>
                      <div className="flex items-start gap-2 text-sm">
                        <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <p className="text-muted-foreground">{aiInsight.suggestion}</p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Recommended Focus */}
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Suggested focus</p>
              <p className="text-sm font-medium text-foreground">{recommendedFocus}</p>
            </div>
            <Link to="/tracks">
              <Button variant="ghost" size="sm" className="h-8">
                Explore
                <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
