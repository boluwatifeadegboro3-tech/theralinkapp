import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { Trans, useTranslation } from 'react-i18next';
import { Target, Settings, ArrowRight, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, Lightbulb, Calendar, Zap, CheckCircle2, Activity } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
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
import { slideDown } from '@/lib/motion';

interface FocusAreasProps {
  userContext: UserContext;
}

interface WeeklyStats {
  checkInCount: number;
  prevWeekCount: number;
  skillPracticeCount: number;
  completedModules: number;
  streakDays: number;
}

interface AIInsight {
  observation: string;
  suggestion: string;
  skillConnection?: string;
}

interface SkillEffectiveness {
  skillName: string;
  avgMoodAfter: number;
  practiceCount: number;
}

export function FocusAreas({ userContext }: FocusAreasProps) {
  const { t, i18n } = useTranslation('dashboard');
  const { primaryGoals, primaryStruggles, moodTrend, recommendedFocus, strengthAreas } = userContext;
  const { user } = useAuth();
  const [showInsights, setShowInsights] = useState(false);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [aiInsight, setAIInsight] = useState<AIInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [topSkill, setTopSkill] = useState<SkillEffectiveness | null>(null);

  const fetchWeeklyStats = async () => {
    if (!user) return;

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    try {
      // Current week check ins
      const { data: checkIns } = await supabase
        .from('check_ins')
        .select('id, created_at')
        .eq('user_id', user.id)
        .gte('created_at', weekAgo.toISOString());

      // Previous week check ins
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

      // Count unique days for check ins
      const uniqueDays = new Set(
        (checkIns || []).map(c => new Date(c.created_at).toDateString())
      );

      // Calculate streak
      let streak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = checkDate.toDateString();
        
        const hasCheckIn = (checkIns || []).some(c => 
          new Date(c.created_at).toDateString() === dateStr
        );
        
        if (hasCheckIn) {
          streak++;
        } else if (i > 0) {
          break;
        }
      }

      setWeeklyStats({
        checkInCount: uniqueDays.size,
        prevWeekCount: prevCheckIns?.length || 0,
        skillPracticeCount: practices?.length || 0,
        completedModules: completions?.length || 0,
        streakDays: streak,
      });
    } catch (error) {
      console.error('Error fetching weekly stats:', error);
    }
  };

  const fetchSkillEffectiveness = async () => {
    if (!user) return;

    try {
      // Get skill practice logs with mood data
      const { data: practices } = await supabase
        .from('skill_practice_log')
        .select('skill_id, practiced_at, confidence_rating')
        .eq('user_id', user.id)
        .order('practiced_at', { ascending: false })
        .limit(50);

      if (!practices || practices.length === 0) return;

      // Group by skill and calculate average confidence (as proxy for effectiveness)
      const skillStats: Record<string, { total: number; count: number }> = {};
      
      for (const practice of practices) {
        if (practice.confidence_rating) {
          if (!skillStats[practice.skill_id]) {
            skillStats[practice.skill_id] = { total: 0, count: 0 };
          }
          skillStats[practice.skill_id].total += practice.confidence_rating;
          skillStats[practice.skill_id].count++;
        }
      }

      // Find the most effective skill
      let bestSkillId: string | null = null;
      let bestAvg = 0;

      for (const [skillId, stats] of Object.entries(skillStats)) {
        if (stats.count >= 2) {
          const avg = stats.total / stats.count;
          if (avg > bestAvg) {
            bestAvg = avg;
            bestSkillId = skillId;
          }
        }
      }

      if (bestSkillId) {
        // Get skill name
        const { data: skill } = await supabase
          .from('skill_library')
          .select('name')
          .eq('id', bestSkillId)
          .single();

        if (skill) {
          setTopSkill({
            skillName: skill.name,
            avgMoodAfter: bestAvg,
            practiceCount: skillStats[bestSkillId].count,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching skill effectiveness:', error);
    }
  };

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchWeeklyStats();
      fetchSkillEffectiveness();
    }
  }, [user]);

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
          topSkill: topSkill?.skillName,
          language: i18n.language,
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
    if (weeklyStats && weeklyStats.streakDays >= 3) {
      return {
        observation: t('focusAreasCard.insights.streakObservation', { count: weeklyStats.streakDays }),
        suggestion: t('focusAreasCard.insights.streakSuggestion'),
        skillConnection: topSkill ? t('focusAreasCard.insights.skillWorksWell', { skillName: topSkill.skillName }) : undefined,
      };
    }

    if (weeklyStats && weeklyStats.checkInCount > weeklyStats.prevWeekCount) {
      return {
        observation: t('focusAreasCard.insights.moreCheckInsObservation', { count: weeklyStats.checkInCount }),
        suggestion: t('focusAreasCard.insights.engagementSuggestion'),
        skillConnection: topSkill ? t('focusAreasCard.insights.practiceMoreSuggestion', { skillName: topSkill.skillName }) : undefined,
      };
    }

    if (moodTrend === 'improving') {
      return {
        observation: t('focusAreasCard.insights.moodImprovingObservation'),
        suggestion: t('focusAreasCard.insights.keepJournalingSuggestion'),
        skillConnection: topSkill ? t('focusAreasCard.insights.mightBeContributing', { skillName: topSkill.skillName }) : undefined,
      };
    }

    if (moodTrend === 'declining') {
      return {
        observation: t('focusAreasCard.insights.moodDippedObservation'),
        suggestion: t('focusAreasCard.insights.tryRegulationSuggestion'),
        skillConnection: topSkill ? t('focusAreasCard.insights.hasHelpedBefore', { skillName: topSkill.skillName }) : undefined,
      };
    }

    if (weeklyStats && weeklyStats.skillPracticeCount >= 3) {
      return {
        observation: t('focusAreasCard.insights.practicedSkillsObservation', { count: weeklyStats.skillPracticeCount }),
        suggestion: t('focusAreasCard.insights.commitmentSuggestion'),
        skillConnection: topSkill ? t('focusAreasCard.insights.mostImprovement', { skillName: topSkill.skillName }) : undefined,
      };
    }

    if (primaryGoals.length > 0) {
      return {
        observation: t('focusAreasCard.insights.focusedOnObservation', { goal: getGoalLabel(primaryGoals[0]).toLowerCase() }),
        suggestion: t('focusAreasCard.insights.smallActionsSuggestion'),
      };
    }

    return {
      observation: t('focusAreasCard.insights.buildingAwarenessObservation'),
      suggestion: t('focusAreasCard.insights.setGoalSuggestion'),
    };
  };

  // Don't show if no goals or struggles detected
  if (primaryGoals.length === 0 && primaryStruggles.length === 0) {
    return (
      <Card className="border-dashed">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            {t('focusAreasCard.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {t('focusAreasCard.emptyMessage')}
          </p>
          <Link to="/profile">
            <Button variant="outline" size="sm" className="w-full">
              <Settings className="h-4 w-4 mr-2" />
              {t('focusAreasCard.setGoals')}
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
    ? t('focusAreasCard.trendImproving')
    : moodTrend === 'declining'
      ? t('focusAreasCard.trendDeclining')
      : t('focusAreasCard.trendStable');

  // Combine goals and detected struggles, removing duplicates
  const allAreas = [...new Set([
    ...primaryGoals.map(g => getGoalLabel(g)),
    ...primaryStruggles,
  ])];

  // Calculate weekly progress percentage (out of 7 days)
  const weeklyProgress = weeklyStats ? Math.min(100, (weeklyStats.checkInCount / 7) * 100) : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            {t('focusAreasCard.title')}
            <FeatureInfo info={t('featureInfo.focusAreas')} />
          </CardTitle>
          <Link to="/profile" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            {t('focusAreasCard.edit')}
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

        {/* Weekly Progress with enhanced stats */}
        {weeklyStats && (
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {t('focusAreasCard.weeklyCheckIns')}
                </span>
                <span className="font-medium text-foreground">
                  {t('focusAreasCard.daysProgress', { count: weeklyStats.checkInCount })}
                </span>
              </div>
              <Progress value={weeklyProgress} className="h-2" />
            </div>

            {/* Mini stats row */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              {weeklyStats.streakDays > 0 && (
                <span className="flex items-center gap-1 text-primary">
                  <Zap className="h-3 w-3" />
                  {t('focusAreasCard.streakDays', { count: weeklyStats.streakDays })}
                </span>
              )}
              {weeklyStats.skillPracticeCount > 0 && (
                <span className="flex items-center gap-1">
                  <Activity className="h-3 w-3" />
                  {t('focusAreasCard.practices', { count: weeklyStats.skillPracticeCount })}
                </span>
              )}
              {weeklyStats.completedModules > 0 && (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {t('focusAreasCard.modules', { count: weeklyStats.completedModules })}
                </span>
              )}
            </div>

            {weeklyStats.checkInCount > weeklyStats.prevWeekCount && (
              <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {t('focusAreasCard.upFromLastWeek')}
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

        {/* Top skill effectiveness */}
        {topSkill && (
          <div className="p-2.5 bg-success/5 rounded-lg border border-success/20">
            <p className="text-xs text-foreground flex items-center gap-1.5">
              <TheralinkLogo size="xs" />
              <span>
                <Trans
                  t={t}
                  i18nKey="focusAreasCard.topSkillWorking"
                  values={{ skillName: topSkill.skillName, count: topSkill.practiceCount }}
                  components={{ 1: <strong /> }}
                />
              </span>
            </p>
          </div>
        )}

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
              <TheralinkLogo size="xs" />
              {t('focusAreasCard.personalizedInsights')}
            </span>
            {showInsights ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          <AnimatePresence>
            {showInsights && (
              <motion.div
                initial={slideDown.initial}
                animate={slideDown.animate}
                exit={slideDown.exit}
                transition={slideDown.transition}
                className="overflow-hidden"
              >
                <div className="pt-3 space-y-3">
                  {loadingInsight ? (
                    <div className="flex items-center justify-center py-4">
                      <BrandLoader className="h-5 w-5 animate-spin text-primary" />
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
                      {aiInsight.skillConnection && (
                        <p className="text-xs text-muted-foreground italic pl-6">
                          {aiInsight.skillConnection}
                        </p>
                      )}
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
              <p className="text-xs text-muted-foreground">{t('focusAreasCard.suggestedFocus')}</p>
              <p className="text-sm font-medium text-foreground">{recommendedFocus}</p>
            </div>
            <Link to="/tracks">
              <Button variant="ghost" size="sm" className="h-8">
                {t('focusAreasCard.explore')}
                <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
