import { useReading } from '@/hooks/useReading';
import { Card, CardContent } from '@/components/ui/card';
import { Info, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface TrackIntroProps {
  /** Track name for display */
  trackName: string;
  /** What this track helps with - outcome statement */
  outcomeStatement?: string;
  /** Custom description of who it's for */
  whoItsFor?: string;
}

export function TrackIntro({
  trackName,
  outcomeStatement,
  whoItsFor,
}: TrackIntroProps) {
  const { t } = useTranslation('tracks');
  const { read } = useReading();

  // Generate sensible defaults based on track name
  const getDefaultWhoItsFor = () => {
    const name = trackName.toLowerCase();
    if (name.includes('anxiety') || name.includes('worry')) {
      return t('trackIntro.whoItsFor.anxiety');
    }
    if (name.includes('depression') || name.includes('low mood')) {
      return t('trackIntro.whoItsFor.depression');
    }
    if (name.includes('stress') || name.includes('burnout')) {
      return t('trackIntro.whoItsFor.stress');
    }
    if (name.includes('transition') || name.includes('change')) {
      return t('trackIntro.whoItsFor.transition');
    }
    if (name.includes('relationship') || name.includes('boundary')) {
      return t('trackIntro.whoItsFor.relationships');
    }
    if (name.includes('grief') || name.includes('loss')) {
      return t('trackIntro.whoItsFor.grief');
    }
    if (name.includes('self') || name.includes('esteem') || name.includes('worth')) {
      return t('trackIntro.whoItsFor.selfWorth');
    }
    if (name.includes('sleep') || name.includes('rest')) {
      return t('trackIntro.whoItsFor.sleep');
    }
    if (name.includes('addiction') || name.includes('compulsive')) {
      return t('trackIntro.whoItsFor.addiction');
    }
    return t('trackIntro.whoItsFor.default');
  };

  const displayWhoItsFor = whoItsFor || getDefaultWhoItsFor();
  const displayOutcome = outcomeStatement ? read(outcomeStatement) : t('trackIntro.defaultOutcome');

  return (
    <Card className="bg-primary/5 border-primary/20 animate-fade-in">
      <CardContent className="py-5 space-y-4">
        {/* What this track helps with */}
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">
              {t('trackIntro.helpsWith')}
            </h3>
            <p className="text-sm text-muted-foreground">{displayOutcome}</p>
          </div>
        </div>

        {/* Who it's for */}
        <div className="pl-8">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{t('trackIntro.forLabel')}</span> {displayWhoItsFor}
          </p>
        </div>

        {/* Important disclaimer */}
        <div className="flex items-start gap-3 pt-2 border-t border-primary/10">
          <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            {t('trackIntro.disclaimer')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
