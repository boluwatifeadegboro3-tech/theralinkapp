import { ReactNode } from 'react';
import { Lock, BookOpen, Users, Brain, FileText, Target, TrendingUp, Trophy } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionCard } from './SubscriptionCard';

interface PremiumGateProps {
  feature: 'tracks' | 'circles' | 'ai_insights' | 'reports' | 'daily_goals' | 'mood_goals' | 'weekly_challenges';
  children: ReactNode;
  compact?: boolean;
}

const featureConfig = {
  tracks: {
    icon: BookOpen,
    title: 'Guided Tracks are a Premium Feature',
    description: 'Unlock all guided self-help tracks with structured modules to help you build lasting skills.',
    benefits: [
      '6+ structured learning tracks',
      'Expert-designed modules',
      'Progress tracking & milestones',
      'Personalized pacing',
    ],
  },
  circles: {
    icon: Users,
    title: 'Peer Circles are a Premium Feature',
    description: 'Connect with others on similar journeys in moderated, safe group sessions.',
    benefits: [
      '11 topic-based support groups',
      'Weekly live sessions',
      'Professional moderation',
      'Structured agendas',
    ],
  },
  ai_insights: {
    icon: Brain,
    title: 'AI Insights are a Premium Feature',
    description: 'Get personalized AI-powered insights based on your check-ins and progress.',
    benefits: [
      'Pattern detection',
      'Personalized recommendations',
      'Progress predictions',
      'Early warning alerts',
    ],
  },
  reports: {
    icon: FileText,
    title: 'Progress Reports are a Premium Feature',
    description: 'Generate detailed PDF reports to track your journey and share with your therapist.',
    benefits: [
      'Comprehensive progress tracking',
      'Shareable with therapists',
      'Mood & stress trends',
      'Goal progress summaries',
    ],
  },
  daily_goals: {
    icon: Target,
    title: 'Daily Wellness Goals are a Premium Feature',
    description: 'Stay on track with personalized daily goals and a visual progress ring.',
    benefits: [
      'Daily micro-action checklist',
      'Visual completion progress ring',
      'Build consistent wellness habits',
      'Track check-ins, skills & journaling',
    ],
  },
  mood_goals: {
    icon: TrendingUp,
    title: 'Mood Goal Tracking is a Premium Feature',
    description: 'Set a personal mood target and track your weekly progress toward feeling better.',
    benefits: [
      'Set weekly mood targets',
      'Track your average mood progress',
      'Celebrate when you hit your goal',
      'Stay motivated with visual tracking',
    ],
  },
  weekly_challenges: {
    icon: Trophy,
    title: 'Weekly Challenges are a Premium Feature',
    description: 'Stay motivated with rotating weekly micro-challenges that build lasting wellness habits.',
    benefits: [
      'New challenge every week',
      'Track progress with visual goals',
      'Earn achievement badges',
      'Build consistent wellness habits',
    ],
  },
};

export function PremiumGate({ feature, children, compact = false }: PremiumGateProps) {
  const { isPremium, loading } = useSubscription();

  // Show children if premium (admin, moderator, org member, or paid subscriber) or still loading (to avoid flash)
  if (loading || isPremium) {
    return <>{children}</>;
  }

  const config = featureConfig[feature];
  const Icon = config.icon;
  
  const title = config.title;
  
  const description = config.description;

  if (compact) {
    return (
      <Card className="relative overflow-hidden">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground mb-4">{description}</p>
          <SubscriptionCard compact />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-muted-foreground" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 mb-6">
          {config.benefits.map((benefit, index) => (
            <li key={index} className="flex items-center gap-2 text-sm text-foreground">
              <span className="text-primary">✓</span>
              {benefit}
            </li>
          ))}
        </ul>
        <SubscriptionCard compact />
      </CardContent>
    </Card>
  );
}
