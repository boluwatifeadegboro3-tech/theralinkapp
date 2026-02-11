import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { ArrowLeft, BookOpen, Users, BarChart3, Heart, Brain, MessageCircle, Target, Compass, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { FeelingPathways } from '@/components/guide/FeelingPathways';

const featureCards = [
  {
    icon: BarChart3,
    title: 'Daily Check-Ins',
    description: "Track your mood and stress levels each day. Over time, you'll see patterns that help you understand your emotional rhythms.",
    link: '/check-in',
    color: 'text-blue-500',
  },
  {
    icon: BookOpen,
    title: 'Guided Tracks',
    description: 'Step-by-step therapeutic modules on topics like anxiety management, burnout recovery, and emotional resilience.',
    link: '/tracks',
    color: 'text-emerald-500',
  },
  {
    icon: Users,
    title: 'Peer Circles',
    description: 'Join small, moderated support groups (max 10 people) to share experiences and learn from others on similar journeys.',
    link: '/circles',
    color: 'text-purple-500',
  },
  {
    icon: Brain,
    title: 'Skill Library',
    description: 'Practice evidence-based coping skills like grounding, breathing exercises, and cognitive reframing — anytime you need them.',
    link: '/skill-library',
    color: 'text-orange-500',
  },
  {
    icon: MessageCircle,
    title: 'AI Support Chat',
    description: 'Chat with Thera, your AI companion, for immediate emotional support, reflection prompts, and skill suggestions.',
    link: '/support-chat',
    color: 'text-pink-500',
  },
  {
    icon: Heart,
    title: 'Emergency Calm',
    description: 'When things feel overwhelming, access instant grounding exercises and crisis resources to help you stabilise.',
    link: '/emergency-calm',
    color: 'text-red-500',
  },
];

const goalMapping: Record<string, { description: string; features: string[] }> = {
  'manage_anxiety': {
    description: 'Work through anxiety triggers, build grounding skills, and gradually expand your comfort zone.',
    features: ['Guided Tracks (Anxiety Reset)', 'Skill Library', 'Daily Check-Ins'],
  },
  'reduce_stress': {
    description: 'Learn to identify stress signals early and develop sustainable recovery practices.',
    features: ['Daily Check-Ins', 'Skill Library', 'Emergency Calm'],
  },
  'improve_mood': {
    description: 'Track emotional patterns, build positive habits, and cultivate daily moments of wellbeing.',
    features: ['Daily Check-Ins', 'Guided Tracks', 'AI Support Chat'],
  },
  'build_resilience': {
    description: 'Strengthen your ability to bounce back from setbacks with evidence-based techniques.',
    features: ['Guided Tracks', 'Skill Library', 'Peer Circles'],
  },
  'better_sleep': {
    description: 'Develop calming routines and address the thoughts that keep you up at night.',
    features: ['Skill Library', 'Daily Check-Ins', 'Emergency Calm'],
  },
  'handle_burnout': {
    description: 'Recognise burnout patterns, protect your energy, and rebuild meaningful engagement.',
    features: ['Guided Tracks (Burnout Recovery)', 'Daily Check-Ins', 'Peer Circles'],
  },
  'process_emotions': {
    description: 'Learn to sit with difficult feelings, name them, and move through them with more ease.',
    features: ['AI Support Chat', 'Daily Check-Ins', 'Skill Library'],
  },
  'connect_with_others': {
    description: 'Find belonging in a safe community where vulnerability is strength.',
    features: ['Peer Circles', 'AI Support Chat', 'Guided Tracks'],
  },
};

export default function AppGuide() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const userGoals = profile?.onboarding_goals || [];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Your Guide</h1>
            <p className="text-xs text-muted-foreground">Everything you need to get the most out of TheraLink</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-8">
        {/* Feeling-based Pathways */}
        <FeelingPathways />

        {/* Getting Started Steps */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Compass className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">Getting Started</h2>
          </div>
          <div className="space-y-3">
            {[
              { step: 1, text: 'Complete your first daily check-in', link: '/check-in' },
              { step: 2, text: 'Explore the skill library and try one skill', link: '/skill-library' },
              { step: 3, text: 'Start a guided track that matches your goals', link: '/tracks' },
              { step: 4, text: 'Join a peer circle when you feel ready', link: '/circles' },
            ].map((item) => (
              <Card
                key={item.step}
                className="cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => navigate(item.link)}
              >
                <CardContent className="py-3 flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{item.step}</span>
                  </div>
                  <span className="text-sm text-foreground">{item.text}</span>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground/30 ml-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Your Goals */}
        {userGoals.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Target className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Your Goals</h2>
            </div>
            <div className="space-y-3">
              {userGoals.map((goal) => {
                const info = goalMapping[goal];
                if (!info) return null;
                return (
                  <Card key={goal}>
                    <CardContent className="py-4">
                      <h3 className="font-medium text-foreground capitalize mb-1">
                        {goal.replace(/_/g, ' ')}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">{info.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {info.features.map((f) => (
                          <Badge key={f} variant="secondary" className="text-xs">
                            {f}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Features Overview */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">Features</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {featureCards.map((feature) => (
              <Card
                key={feature.title}
                className="cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => navigate(feature.link)}
              >
                <CardContent className="py-4">
                  <div className="flex items-start gap-3">
                    <feature.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${feature.color}`} />
                    <div>
                      <h3 className="font-medium text-foreground text-sm">{feature.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Tips */}
        <section>
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                Tips for Your Journey
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• <strong>Consistency over intensity</strong> — A 2-minute daily check-in is more valuable than an hour once a month.</p>
              <p>• <strong>Start small</strong> — Pick one track or one skill and give it a proper try before exploring others.</p>
              <p>• <strong>Be honest</strong> — Your check-ins are private. The more authentic your data, the better insights you'll receive.</p>
              <p>• <strong>Ask for help</strong> — Use the emergency calm tools whenever you need them. There's no threshold for "bad enough."</p>
            </CardContent>
          </Card>
        </section>
      </main>

      <MobileBottomNav />
    </div>
  );
}
