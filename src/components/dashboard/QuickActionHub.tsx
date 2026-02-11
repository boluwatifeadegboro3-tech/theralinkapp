import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wind, Brain, MessageCircle, AlertTriangle, Compass, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface QuickAction {
  id: string;
  icon: React.ElementType;
  labelKey: string;
  descKey: string;
  link: string;
  color: string;
  bgColor: string;
}

const quickActions: QuickAction[] = [
  {
    id: 'anxious',
    icon: Brain,
    labelKey: 'quickActions.anxious',
    descKey: 'quickActions.anxiousDesc',
    link: '/emergency-calm?start=grounding',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    id: 'stressed',
    icon: Wind,
    labelKey: 'quickActions.stressed',
    descKey: 'quickActions.stressedDesc',
    link: '/emergency-calm?start=breathing',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
  },
  {
    id: 'sad',
    icon: MessageCircle,
    labelKey: 'quickActions.sad',
    descKey: 'quickActions.sadDesc',
    link: '/support-chat',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    id: 'spiraling',
    icon: AlertTriangle,
    labelKey: 'quickActions.spiraling',
    descKey: 'quickActions.spiralingDesc',
    link: '/emergency-calm',
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/10',
  },
];

export function QuickActionHub() {
  const { t } = useTranslation('dashboard');
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem('theralink_quickhub_dismissed') === 'true';
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    sessionStorage.setItem('theralink_quickhub_dismissed', 'true');
    setDismissed(true);
  };

  return (
    <Card className="mb-6 border-primary/20 bg-primary/5">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">{t('quickActions.title')}</h3>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.id} to={action.link}>
                <div className="flex items-center gap-2.5 p-3 rounded-lg border border-border/50 bg-card hover:bg-accent/50 transition-colors cursor-pointer active:scale-[0.98]">
                  <div className={`w-9 h-9 rounded-full ${action.bgColor} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-4 w-4 ${action.color}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground leading-tight">{t(action.labelKey)}</p>
                    <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">{t(action.descKey)}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Link to="/guide" className="flex-1">
            <Button variant="outline" size="sm" className="w-full text-xs">
              {t('quickActions.exploreAll')}
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleDismiss} className="text-xs text-muted-foreground">
            {t('quickActions.dismiss')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
