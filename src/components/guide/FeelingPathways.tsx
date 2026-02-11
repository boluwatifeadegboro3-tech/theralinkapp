import { Link } from 'react-router-dom';
import { Wind, Brain, MessageCircle, Users, Zap, AlertTriangle, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Pathway {
  feeling: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  primaryAction: string;
  primaryLink: string;
  secondaryAction: string;
  secondaryLink: string;
}

const pathways: Pathway[] = [
  {
    feeling: 'Anxious or worried',
    icon: Brain,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    primaryAction: '5-4-3-2-1 Grounding',
    primaryLink: '/emergency-calm?start=grounding',
    secondaryAction: 'Anxiety Reset track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Overwhelmed or stressed',
    icon: Wind,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    primaryAction: 'Breathing exercise',
    primaryLink: '/emergency-calm?start=breathing',
    secondaryAction: 'Burnout Recovery track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Sad or low',
    icon: MessageCircle,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    primaryAction: 'Chat with Thera',
    primaryLink: '/support-chat',
    secondaryAction: 'Mood & Depression track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Lonely or disconnected',
    icon: Users,
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
    primaryAction: 'Join a Peer Circle',
    primaryLink: '/circles',
    secondaryAction: 'Connection track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Stuck or overthinking',
    icon: Zap,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    primaryAction: 'Thought Reset',
    primaryLink: '/emergency-calm?start=breathing',
    secondaryAction: 'Cognitive skills',
    secondaryLink: '/skill-library',
  },
  {
    feeling: 'In crisis',
    icon: AlertTriangle,
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/10',
    primaryAction: 'Emergency Calm tools',
    primaryLink: '/emergency-calm',
    secondaryAction: 'Get Help resources',
    secondaryLink: '/get-help',
  },
];

export function FeelingPathways() {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold text-foreground">I'm Feeling...</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        Not sure where to start? Pick what matches how you feel right now.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {pathways.map((pathway) => {
          const Icon = pathway.icon;
          return (
            <Card key={pathway.feeling} className="border-border/50 hover:border-border transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-9 h-9 rounded-full ${pathway.bgColor} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-4 w-4 ${pathway.color}`} />
                  </div>
                  <h3 className="font-medium text-foreground text-sm pt-1.5">{pathway.feeling}</h3>
                </div>

                <div className="space-y-2 pl-12">
                  <Link
                    to={pathway.primaryLink}
                    className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>{pathway.primaryAction}</span>
                  </Link>
                  <Link
                    to={pathway.secondaryLink}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <ArrowRight className="h-3 w-3" />
                    <span>Then explore: {pathway.secondaryAction}</span>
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
