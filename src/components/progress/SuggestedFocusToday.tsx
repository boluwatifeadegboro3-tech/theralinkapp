import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

interface SuggestedFocusTodayProps {
  checkIns: { mood_int: number; stress_int: number; created_at: string; reflection_text?: string | null }[];
  completions: { completed_at?: string | null }[];
  moodTrend: { direction: 'up' | 'down' | 'stable' };
  todayCheckedIn: boolean;
}

function deriveSuggestion(props: SuggestedFocusTodayProps): {
  message: string;
  cta: string;
  route: string;
} {
  const { checkIns, completions, moodTrend, todayCheckedIn } = props;

  // 1. Mood declining
  if (moodTrend.direction === 'down') {
    return {
      message: "Your mood has been lower recently. A grounding exercise might help.",
      cta: "Try an exercise",
      route: "/tools",
    };
  }

  // 2. High stress
  if (checkIns.length > 0) {
    const latest = checkIns[checkIns.length - 1];
    if (latest.stress_int >= 4) {
      return {
        message: "Your stress is elevated. Try a calming session.",
        cta: "Open calming tools",
        route: "/tools",
      };
    }
  }

  // 3. No check-in today
  if (!todayCheckedIn) {
    return {
      message: "You haven't checked in today. A quick reflection helps track patterns.",
      cta: "Check in now",
      route: "/check-in",
    };
  }

  // 4. Low reflection rate
  const reflections = checkIns.filter(c => c.reflection_text && c.reflection_text.trim().length > 0).length;
  const reflectionRate = checkIns.length > 0 ? reflections / checkIns.length : 0;
  if (reflectionRate < 0.3 && checkIns.length >= 3) {
    return {
      message: "Adding reflections to your check-ins helps your therapist understand context.",
      cta: "Add a reflection",
      route: "/check-in",
    };
  }

  // 5. No recent exercises (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentExercises = completions.filter(c => c.completed_at && new Date(c.completed_at) >= sevenDaysAgo);
  if (recentExercises.length === 0) {
    return {
      message: "Try a therapeutic exercise — clients who practice between sessions improve faster.",
      cta: "Explore tools",
      route: "/tools",
    };
  }

  // 6. Mood stable + active
  if (moodTrend.direction === 'up') {
    return {
      message: "You're on a roll! Keep the momentum with today's exercise.",
      cta: "Continue practicing",
      route: "/tools",
    };
  }

  // 7. Default
  return {
    message: "Things look stable. Consider journaling about what's working well.",
    cta: "Write a reflection",
    route: "/check-in",
  };
}

export function SuggestedFocusToday(props: SuggestedFocusTodayProps) {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const suggestion = useMemo(() => deriveSuggestion(props), [props]);

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary mt-0.5">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-primary uppercase tracking-wide mb-1">Suggested focus today</p>
            <p className="text-sm text-foreground leading-relaxed">{suggestion.message}</p>
            <Button
              size="sm"
              className="mt-3 gap-1.5"
              onClick={() => navigate(suggestion.route)}
            >
              {suggestion.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
