import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wind, Brain, MessageCircle, Users, Zap, AlertTriangle, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Pathway {
  key: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  primaryLink: string;
  secondaryLink: string;
}

const pathways: Pathway[] = [
  {
    key: 'anxious',
    icon: Brain,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    primaryLink: '/emergency-calm?start=grounding',
    secondaryLink: '/tracks',
  },
  {
    key: 'overwhelmed',
    icon: Wind,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    primaryLink: '/emergency-calm?start=breathing',
    secondaryLink: '/tracks',
  },
  {
    key: 'sad',
    icon: MessageCircle,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    primaryLink: '/support-chat',
    secondaryLink: '/tracks',
  },
  {
    key: 'lonely',
    icon: Users,
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
    primaryLink: '/circles',
    secondaryLink: '/tracks',
  },
  {
    key: 'stuck',
    icon: Zap,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    primaryLink: '/emergency-calm?start=breathing',
    secondaryLink: '/skill-library',
  },
  {
    key: 'crisis',
    icon: AlertTriangle,
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/10',
    primaryLink: '/emergency-calm',
    secondaryLink: '/get-help',
  },
];

export function FeelingPathways() {
  const { t } = useTranslation('common');
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold text-foreground">{t('feelingPathways.heading')}</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        {t('feelingPathways.subheading')}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {pathways.map((pathway) => {
          const feeling = t(`feelingPathways.${pathway.key}.feeling`);
          const primaryAction = t(`feelingPathways.${pathway.key}.primaryAction`);
          const secondaryAction = t(`feelingPathways.${pathway.key}.secondaryAction`);
          const Icon = pathway.icon;
          return (
            <Card key={pathway.key} className="border-border/50 hover:border-border transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-9 h-9 rounded-full ${pathway.bgColor} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-4 w-4 ${pathway.color}`} />
                  </div>
                  <h3 className="font-medium text-foreground text-sm pt-1.5">{feeling}</h3>
                </div>

                <div className="space-y-2 pl-12">
                  <Link
                    to={pathway.primaryLink}
                    className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>{primaryAction}</span>
                  </Link>
                  <Link
                    to={pathway.secondaryLink}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <ArrowRight className="h-3 w-3" />
                    <span>{t('feelingPathways.thenExplore', { action: secondaryAction })}</span>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
