import { Link } from 'react-router-dom';
import { Target, Settings, ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserContext, getGoalLabel } from '@/hooks/useUserContext';
import { cn } from '@/lib/utils';

interface FocusAreasProps {
  userContext: UserContext;
}

export function FocusAreas({ userContext }: FocusAreasProps) {
  const { primaryGoals, primaryStruggles, moodTrend, recommendedFocus, strengthAreas } = userContext;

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
      ? 'Mood declining'
      : 'Mood stable';

  // Combine goals and detected struggles, removing duplicates
  const allAreas = [...new Set([
    ...primaryGoals.map(g => getGoalLabel(g)),
    ...primaryStruggles,
  ])].slice(0, 4);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Your Focus Areas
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

        {/* Current Trend */}
        <div className="flex items-center justify-between text-sm">
          <div className={cn("flex items-center gap-1.5", trendColor)}>
            <TrendIcon className="h-4 w-4" />
            <span>{trendLabel}</span>
          </div>
          {strengthAreas.length > 0 && (
            <span className="text-xs text-muted-foreground">
              ✓ {strengthAreas[0]}
            </span>
          )}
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
