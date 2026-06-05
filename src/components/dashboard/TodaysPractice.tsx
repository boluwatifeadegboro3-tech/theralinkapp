import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, Sun, Moon, Clock, ArrowRight, Heart, Wind, Anchor, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InlinePractice } from './InlinePractice';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useTodaysPractice } from '@/hooks/useTodaysPractice';

const reasonIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  stress: Wind, mood: Heart, time: Clock, familiarity: Zap, variety: Sparkles,
};

const reasonLabelKeys: Record<string, string> = {
  stress: 'todaysPractice.forStress',
  mood: 'todaysPractice.forMood',
  time: 'todaysPractice.perfectTiming',
  familiarity: 'todaysPractice.buildingPractice',
  variety: 'todaysPractice.trySomethingNew',
};

export function TodaysPractice() {
  const { t } = useTranslation('dashboard');
  const { practice, loading } = useTodaysPractice();

  const getTimeIcon = () => {
    if (!practice?.timeAnchor) return <Clock className="h-3 w-3" />;
    if (practice.timeAnchor.toLowerCase().includes('morning')) return <Sun className="h-3 w-3" />;
    if (practice.timeAnchor.toLowerCase().includes('evening')) return <Moon className="h-3 w-3" />;
    return <Clock className="h-3 w-3" />;
  };

  if (loading) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-5">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-16 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!practice) return null;

  const ReasonIcon = practice.matchReason ? reasonIcons[practice.matchReason] : Sparkles;
  const reasonLabel = practice.matchReason ? t(reasonLabelKeys[practice.matchReason]) : t('todaysPractice.suggestedPractice');

  if (practice.exerciseSteps && practice.exerciseSteps.length >= 2) {
    return (
      <InlinePractice
        title={t('todaysPractice.title')}
        description={practice.exercise}
        steps={practice.exerciseSteps}
        trackId={practice.trackId}
        moduleId={practice.moduleId}
        whyItWorks={practice.whyThisPractice}
      />
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <TheralinkLogo size="xs" />
          {t('todaysPractice.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1 text-xs">
              <ReasonIcon className="h-3 w-3" />
              {reasonLabel}
            </Badge>
            {practice.timeAnchor && (
              <Badge variant="outline" className="gap-1 text-xs">
                {getTimeIcon()}
                {practice.timeAnchor}
              </Badge>
            )}
          </div>
          <div>
            <p className="text-sm text-foreground leading-relaxed mb-1">{practice.exercise}</p>
            {practice.whyThisPractice && <p className="text-xs text-muted-foreground italic">{practice.whyThisPractice}</p>}
            <p className="text-xs text-muted-foreground mt-2">{t('todaysPractice.from', { title: practice.moduleTitle })}</p>
          </div>
          <Button variant="soft" size="sm" className="w-full gap-2" asChild>
            <Link to={`/tracks?trackId=${practice.trackId}&moduleId=${practice.moduleId}`}>
              {t('todaysPractice.tryNow')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
