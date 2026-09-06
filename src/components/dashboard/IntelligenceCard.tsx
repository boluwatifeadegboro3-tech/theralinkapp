import { memo, useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, TrendingDown, Sparkles, Lightbulb, ShieldAlert, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserIntelligence, type IntelligenceInsight } from '@/hooks/useUserIntelligence';
import { resolveSuggestionRoute } from '@/lib/appRoutes';

const FOREST_DEEP = 'hsl(var(--forest))';
const FOREST = 'hsl(var(--sage))';
const AMBER = '#a8563f';
const CREAM = 'hsl(var(--cream))';

interface IntelligenceCardProps {
  hasRiskFlag?: boolean;
}

function insightIcon(insight: IntelligenceInsight) {
  if (insight.type === 'risk') return <ShieldAlert className="h-4 w-4" />;
  if (insight.type === 'resilience') return <Sparkles className="h-4 w-4" />;
  if (insight.type === 'recommendation') return <Lightbulb className="h-4 w-4" />;
  return <TrendingDown className="h-4 w-4" />;
}

function insightStyle(insight: IntelligenceInsight) {
  if (insight.type === 'risk') {
    return {
      border: `1px solid rgba(168,86,63,0.25)`,
      background: 'hsl(var(--card))',
      leftBorder: AMBER,
      iconColor: AMBER,
      labelColor: AMBER,
    };
  }
  if (insight.type === 'resilience') {
    return {
      border: `1px solid rgba(74,124,106,0.25)`,
      background: CREAM,
      leftBorder: FOREST,
      iconColor: FOREST,
      labelColor: FOREST_DEEP,
    };
  }
  return {
    border: `1px solid rgba(74,124,106,0.18)`,
    background: 'hsl(var(--card))',
    leftBorder: FOREST,
    iconColor: FOREST,
    labelColor: FOREST_DEEP,
  };
}

export const IntelligenceCard = memo(function IntelligenceCard({ hasRiskFlag }: IntelligenceCardProps) {
  const { data, loading, dismissInsight } = useUserIntelligence();
  const [hidden, setHidden] = useState(false);

  const insight = data?.recent_insights?.[0];

  // Dismissing it or acting on it both retire this exact insight for good.
  const retire = useCallback(() => {
    if (!insight) return;
    setHidden(true);
    void dismissInsight(insight);
  }, [insight, dismissInsight]);

  const handleDismiss = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      retire();
    },
    [retire],
  );

  if (loading) return null;
  if (!insight || hidden) return null;
  if (hasRiskFlag && insight.type !== 'risk') return null;


  const style = insightStyle(insight);
  // Never render a destination that does not resolve to a real screen.
  const target = resolveSuggestionRoute(insight.route);

  return (
    <div
      className="rounded-2xl p-4 relative overflow-hidden"
      style={{
        background: style.background,
        border: style.border,
        borderLeftWidth: 3,
        borderLeftColor: style.leftBorder,
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="shrink-0 mt-0.5"
          style={{ color: style.iconColor }}
          aria-hidden="true"
        >
          {insightIcon(insight)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: style.labelColor }}
            >
              {insight.type === 'risk' && 'Worth noting'}
              {insight.type === 'pattern' && 'Pattern'}
              {insight.type === 'resilience' && 'A strength'}
              {insight.type === 'recommendation' && 'Suggestion'}
            </p>
            {insight.dismissible && (
              <button
                type="button"
                onClick={handleDismiss}
                className="shrink-0 rounded-full p-1 hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
                aria-label="Dismiss this insight"
              >
                <X className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            )}

          </div>
          <p className="text-[14px] font-medium leading-snug mt-1" style={{ color: 'hsl(var(--ink))' }}>
            {insight.summary}
          </p>
          {insight.detail && (
            <p className="text-[12.5px] leading-snug mt-1.5" style={{ color: 'hsl(var(--ink-soft))' }}>
              {insight.detail}
            </p>
          )}
          {target && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 h-8 px-2 text-xs font-medium hover:bg-transparent hover:underline p-0"
              asChild
            >
              <Link
                to={target as string}
                onClick={retire}
                className="inline-flex items-center gap-1"
              >
                {routeLabel(target as string)}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
});

function routeLabel(route: string): string {
  const path = route.split('?')[0];
  if (path.startsWith('/check-in')) return 'Check in';
  if (path.startsWith('/journal')) return 'Open journal';
  if (path.startsWith('/emergency-calm')) return 'Try a reset';
  if (path.startsWith('/ritual/evening')) return 'Evening ritual';
  if (path.startsWith('/tools') || path.startsWith('/skill-library')) return 'Open the tool';
  if (path.startsWith('/progress') || path.startsWith('/growth')) return 'View progress';
  if (path === '/thera' || path === '/chat' || path === '/support-chat') return 'Talk to Thera';
  return 'Open';
}
