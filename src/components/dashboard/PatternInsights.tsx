import { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Lightbulb, X, TrendingUp, Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  feeling_tags?: string[] | null;
}

interface PatternInsightsProps {
  checkIns: CheckIn[];
  onDismissInsight?: (insightId: string) => void;
}

interface Insight {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  trackSuggestion?: string;
}

export function PatternInsights({ checkIns, onDismissInsight }: PatternInsightsProps) {
  const [dismissedInsights, setDismissedInsights] = useState<Set<string>>(new Set());

  const insights = useMemo(() => {
    const discovered: Insight[] = [];
    
    if (checkIns.length < 3) return discovered;

    // Analyze day-of-week patterns
    const dayMoods: Record<number, number[]> = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    checkIns.forEach(c => {
      const day = new Date(c.created_at).getDay();
      if (!dayMoods[day]) dayMoods[day] = [];
      dayMoods[day].push(c.mood_int);
    });

    // Find best and worst days
    let bestDay = -1, worstDay = -1;
    let bestAvg = 0, worstAvg = 10;

    Object.entries(dayMoods).forEach(([day, moods]) => {
      if (moods.length >= 2) {
        const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
        if (avg > bestAvg) {
          bestAvg = avg;
          bestDay = parseInt(day);
        }
        if (avg < worstAvg) {
          worstAvg = avg;
          worstDay = parseInt(day);
        }
      }
    });

    if (bestDay !== -1 && bestAvg >= 6.5) {
      discovered.push({
        id: 'best-day',
        icon: <Calendar className="h-4 w-4" />,
        title: `${dayNames[bestDay]}s are your strongest`,
        description: `You tend to feel best on ${dayNames[bestDay]}s with an average mood of ${bestAvg.toFixed(1)}.`,
      });
    }

    if (worstDay !== -1 && worstAvg <= 4.5 && worstDay !== bestDay) {
      discovered.push({
        id: 'worst-day',
        icon: <Calendar className="h-4 w-4" />,
        title: `${dayNames[worstDay]}s can be challenging`,
        description: `Consider planning self-care activities for ${dayNames[worstDay]}s when your mood tends to dip.`,
        trackSuggestion: 'Emotional Regulation',
      });
    }

    // Analyze mood-stress correlation
    if (checkIns.length >= 5) {
      const highStressDays = checkIns.filter(c => c.stress_int >= 7);
      const lowStressDays = checkIns.filter(c => c.stress_int <= 4);

      if (highStressDays.length >= 2 && lowStressDays.length >= 2) {
        const highStressMood = highStressDays.reduce((a, c) => a + c.mood_int, 0) / highStressDays.length;
        const lowStressMood = lowStressDays.reduce((a, c) => a + c.mood_int, 0) / lowStressDays.length;

        if (lowStressMood - highStressMood >= 2) {
          discovered.push({
            id: 'stress-mood-link',
            icon: <TrendingUp className="h-4 w-4" />,
            title: 'Stress affects your mood',
            description: `Your mood is ${(lowStressMood - highStressMood).toFixed(1)} points higher on low-stress days. Stress management could help.`,
            trackSuggestion: 'Anxiety Basics',
          });
        }
      }
    }

    // Analyze check-in timing patterns
    const hours = checkIns.map(c => new Date(c.created_at).getHours());
    const morningCount = hours.filter(h => h < 12).length;
    const eveningCount = hours.filter(h => h >= 18).length;

    if (checkIns.length >= 5) {
      if (morningCount >= checkIns.length * 0.6) {
        discovered.push({
          id: 'morning-pattern',
          icon: <Clock className="h-4 w-4" />,
          title: 'Morning reflection works for you',
          description: 'You typically check in during the morning. This is a great habit for setting intentions.',
        });
      } else if (eveningCount >= checkIns.length * 0.6) {
        discovered.push({
          id: 'evening-pattern',
          icon: <Clock className="h-4 w-4" />,
          title: 'Evening reflection suits you',
          description: 'You often check in during the evening. This is great for processing your day.',
        });
      }
    }

    // Analyze feeling tags if available
    const allTags: string[] = [];
    checkIns.forEach(c => {
      if (c.feeling_tags) allTags.push(...c.feeling_tags);
    });

    if (allTags.length >= 3) {
      const tagCounts: Record<string, number> = {};
      allTags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });

      const topTag = Object.entries(tagCounts)
        .sort(([, a], [, b]) => b - a)[0];

      if (topTag && topTag[1] >= 3) {
        const negativeEmotions = ['anxious', 'overwhelmed', 'sad', 'lonely', 'stressed', 'frustrated'];
        const isNegative = negativeEmotions.some(e => topTag[0].toLowerCase().includes(e));

        if (isNegative) {
          discovered.push({
            id: 'recurring-feeling',
            icon: <Lightbulb className="h-4 w-4" />,
            title: `"${topTag[0]}" comes up often`,
            description: `This feeling appeared in ${topTag[1]} of your recent check-ins. There are tracks designed to help with this.`,
            trackSuggestion: topTag[0].toLowerCase().includes('anx') ? 'Anxiety Basics' : 'Emotional Regulation',
          });
        }
      }
    }

    return discovered;
  }, [checkIns]);

  const handleDismiss = (insightId: string) => {
    setDismissedInsights(prev => new Set([...prev, insightId]));
    onDismissInsight?.(insightId);
  };

  const visibleInsights = insights.filter(i => !dismissedInsights.has(i.id));

  if (visibleInsights.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Lightbulb className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Patterns We've Noticed</span>
      </div>
      
      <div className="space-y-2">
        {visibleInsights.slice(0, 2).map((insight) => (
          <Card key={insight.id} className="bg-primary/5 border-primary/20">
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-primary/10 text-primary shrink-0">
                  {insight.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">{insight.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{insight.description}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0"
                  onClick={() => handleDismiss(insight.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
