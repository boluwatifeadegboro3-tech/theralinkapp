import { Card, CardContent } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface PastSuccessRecallProps {
  actions: string[];
}

export function PastSuccessRecall({ actions }: PastSuccessRecallProps) {
  const { t } = useTranslation('tracks');
  if (actions.length === 0) return null;

  return (
    <Card className="animate-fade-in bg-accent/30 border-accent">
      <CardContent className="py-4 flex items-start gap-3">
        <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
            {t('pastSuccessRecall.helpedBefore')}
          </p>
          <ul className="space-y-1">
            {actions.slice(0, 2).map((action, index) => (
              <li key={index} className="text-sm text-foreground">
                • {action}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
