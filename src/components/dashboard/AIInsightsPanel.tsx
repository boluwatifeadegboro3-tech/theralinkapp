import { useState, forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Brain, 
  Lightbulb, 
  Users, 
  AlertTriangle, 
  Sparkles, 
  X, 
  ChevronRight,
  TrendingUp,
  Calendar,
  RefreshCw,
  Target,
  Zap
} from 'lucide-react';
import { useAIInsights, AIInsight } from '@/hooks/useAIInsights';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain,
  Lightbulb,
  Users,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Calendar,
  Target,
  Zap,
};

const typeStyles: Record<string, { bg: string; border: string; iconBg: string; badge: string }> = {
  warning: {
    bg: 'bg-destructive/5',
    border: 'border-destructive/20',
    iconBg: 'bg-destructive/10 text-destructive',
    badge: 'bg-destructive text-destructive-foreground',
  },
  prediction: {
    bg: 'bg-primary/5',
    border: 'border-primary/20',
    iconBg: 'bg-primary/10 text-primary',
    badge: 'bg-primary text-primary-foreground',
  },
  intervention: {
    bg: 'bg-accent/50',
    border: 'border-accent',
    iconBg: 'bg-accent text-accent-foreground',
    badge: 'bg-secondary text-secondary-foreground',
  },
  cohort: {
    bg: 'bg-blue-500/5',
    border: 'border-blue-500/20',
    iconBg: 'bg-blue-500/10 text-blue-600',
    badge: 'bg-blue-500 text-white',
  },
  celebration: {
    bg: 'bg-success/5',
    border: 'border-success/20',
    iconBg: 'bg-success/10 text-success',
    badge: 'bg-success text-success-foreground',
  },
  milestone: {
    bg: 'bg-amber-500/5',
    border: 'border-amber-500/20',
    iconBg: 'bg-amber-500/10 text-amber-600',
    badge: 'bg-amber-500 text-white',
  },
  connection: {
    bg: 'bg-violet-500/5',
    border: 'border-violet-500/20',
    iconBg: 'bg-violet-500/10 text-violet-600',
    badge: 'bg-violet-500 text-white',
  },
};

const priorityLabels: Record<string, string> = {
  high: 'Important',
  medium: 'Suggested',
  low: 'Note',
};

const typeLabels: Record<string, string> = {
  warning: 'Needs attention',
  prediction: 'Pattern detected',
  intervention: 'Try this',
  cohort: 'Community insight',
  celebration: 'Achievement',
  milestone: 'Milestone',
  connection: 'Connection',
};

interface InsightCardProps {
  insight: AIInsight;
  onDismiss: () => void;
  onAction: () => void;
}

const InsightCard = forwardRef<HTMLDivElement, InsightCardProps>(function InsightCard({ insight, onDismiss, onAction }, ref) {
  const { insight_data, insight_type, acted_on } = insight;
  const IconComponent = iconMap[insight_data.icon || 'Lightbulb'] || Lightbulb;
  const styles = typeStyles[insight_type] || typeStyles.intervention;

  return (
    <Card ref={ref} className={cn(
      'transition-all duration-200 hover:shadow-md',
      styles.bg,
      styles.border,
      acted_on && 'opacity-75'
    )}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn('p-2 rounded-full shrink-0', styles.iconBg)}>
            <IconComponent className="h-4 w-4" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h4 className="font-medium text-sm text-foreground">
                {insight_data.title}
              </h4>
              <Badge variant="outline" className={cn('text-xs px-1.5 py-0', styles.badge)}>
                {typeLabels[insight_type] || insight_type}
              </Badge>
            </div>
            
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              {insight_data.description}
            </p>
            
            {insight_data.actionUrl && insight_data.actionLabel && (
              <Button
                variant="soft"
                size="sm"
                className="h-7 text-xs"
                asChild
                onClick={onAction}
              >
                <Link to={insight_data.actionUrl}>
                  {insight_data.actionLabel}
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0 opacity-50 hover:opacity-100"
            onClick={onDismiss}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

function InsightSkeleton() {
  return (
    <Card className="bg-muted/30 border-muted">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-7 w-24" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface AIInsightsPanelProps {
  maxInsights?: number;
  showHeader?: boolean;
  compact?: boolean;
}

export function AIInsightsPanel({ maxInsights = 3, showHeader = true, compact = false }: AIInsightsPanelProps) {
  const { insights, isLoading, dismiss, markActedOn, refreshInsights } = useAIInsights();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleDismiss = async (insightId: string) => {
    await dismiss(insightId);
  };

  const handleAction = async (insightId: string) => {
    await markActedOn(insightId);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshInsights();
    setIsRefreshing(false);
  };

  // Sort insights by priority and type
  const sortedInsights = [...insights].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const typeOrder = { warning: 0, intervention: 1, prediction: 2, milestone: 3, celebration: 4, cohort: 5 };
    
    const aPriority = priorityOrder[a.insight_data.priority as keyof typeof priorityOrder] ?? 2;
    const bPriority = priorityOrder[b.insight_data.priority as keyof typeof priorityOrder] ?? 2;
    
    if (aPriority !== bPriority) return aPriority - bPriority;
    
    const aType = typeOrder[a.insight_type as keyof typeof typeOrder] ?? 5;
    const bType = typeOrder[b.insight_type as keyof typeof typeOrder] ?? 5;
    
    return aType - bType;
  });

  const visibleInsights = sortedInsights.slice(0, maxInsights);

  // Loading state
  if (isLoading && insights.length === 0) {
    return (
      <div className="space-y-3">
        {showHeader && (
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">AI Insights</span>
          </div>
        )}
        <InsightSkeleton />
        {!compact && <InsightSkeleton />}
      </div>
    );
  }

  // No insights state
  if (insights.length === 0 && !isLoading) {
    return (
      <Card className="bg-muted/30 border-muted">
        <CardContent className="p-6 text-center">
          <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            Check in a few more times to unlock personalized AI insights
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">AI Insights</span>
            <Badge variant="secondary" className="text-xs">
              {insights.length}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn('h-3 w-3 mr-1', isRefreshing && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      )}
      
      <div className="space-y-2">
        {visibleInsights.map((insight) => (
          <InsightCard
            key={insight.id}
            insight={insight}
            onDismiss={() => handleDismiss(insight.id)}
            onAction={() => handleAction(insight.id)}
          />
        ))}
      </div>

      {insights.length > maxInsights && (
        <p className="text-xs text-muted-foreground text-center">
          +{insights.length - maxInsights} more insights
        </p>
      )}
    </div>
  );
}
