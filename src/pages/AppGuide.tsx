import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import {
  BookOpen, Users, BarChart3, Heart, Brain,
  MessageCircle, Target, Compass, Sparkles, Activity,
  BookMarked, Shield, Zap, Search, FileText, TrendingUp, Wind
} from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { FeelingPathways } from '@/components/guide/FeelingPathways';

const allFeatures = [
  {
    icon: BarChart3,
    title: 'Daily Check in',
    description: 'Log your mood and stress in under a minute. Track your emotional patterns over time.',
    link: '/check-in',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    tag: 'Core',
  },
  {
    icon: MessageCircle,
    title: 'Talk to Thera',
    description: 'Your AI companion available 24/7 for emotional support, reflection, and guidance.',
    link: '/support-chat',
    color: 'text-pink-500',
    bg: 'bg-pink-500/10',
    tag: 'AI',
  },
  {
    icon: Brain,
    title: 'Skill Library',
    description: 'Evidence-based grounding, breathing, and cognitive reframing exercises. anytime.',
    link: '/skill-library',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    tag: 'Tools',
  },
  {
    icon: BookOpen,
    title: 'Guided Tracks',
    description: 'Step by step therapeutic modules on anxiety, burnout, resilience, and more.',
    link: '/tracks',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    tag: 'Core',
  },
  {
    icon: Users,
    title: 'Peer Circles',
    description: 'Join small, moderated support groups with others on a similar journey.',
    link: '/circles',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    tag: 'Community',
  },
  {
    icon: Heart,
    title: 'Emergency Calm',
    description: 'Instant grounding tools and crisis resources for overwhelming moments.',
    link: '/emergency-calm',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    tag: 'Crisis',
  },
  {
    icon: BookMarked,
    title: 'Journal',
    description: 'Write freely and privately. Guided prompts to help you process and reflect.',
    link: '/journal',
    color: 'text-sky-500',
    bg: 'bg-sky-500/10',
    tag: 'Reflect',
  },
  {
    icon: TrendingUp,
    title: 'My Progress',
    description: 'Visualise your emotional journey. streaks, mood trends, and milestones.',
    link: '/progress',
    color: 'text-green-500',
    bg: 'bg-green-500/10',
    tag: 'Insights',
  },
  {
    icon: FileText,
    title: 'Reflections',
    description: 'Review your past reflections and identify recurring themes in your thinking.',
    link: '/reflections',
    color: 'text-indigo-500',
    bg: 'bg-indigo-500/10',
    tag: 'Reflect',
  },
  {
    icon: Search,
    title: 'Find a Therapist',
    description: 'Connect with a verified therapist for professional, ongoing support.',
    link: '/therapists',
    color: 'text-teal-500',
    bg: 'bg-teal-500/10',
    tag: 'Professional',
  },
  {
    icon: Zap,
    title: 'Stability Sprint',
    description: 'A focused 7-day programme to rebuild stability and daily healthy habits.',
    link: '/stability-sprint',
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
    tag: 'Programme',
  },
  {
    icon: Shield,
    title: 'Get Help',
    description: 'Crisis resources, helplines, and emergency contacts available worldwide.',
    link: '/get-help',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    tag: 'Crisis',
  },
  {
    icon: Wind,
    title: 'Breathing Exercises',
    description: 'Guided breathing patterns to reduce anxiety and regulate your nervous system.',
    link: '/skill-library',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
    tag: 'Tools',
  },
  {
    icon: Activity,
    title: 'Mood Insights',
    description: 'AI-powered insights based on your check in patterns and emotional data.',
    link: '/insights',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
    tag: 'AI',
  },
];

const goalMapping: Record<string, { description: string; features: string[] }> = {
  'manage_anxiety': {
    description: 'Work through anxiety triggers, build grounding skills, and gradually expand your comfort zone.',
    features: ['Guided Tracks', 'Skill Library', 'Daily Check in'],
  },
  'reduce_stress': {
    description: 'Learn to identify stress signals early and develop sustainable recovery practices.',
    features: ['Daily Check in', 'Skill Library', 'Emergency Calm'],
  },
  'improve_mood': {
    description: 'Track emotional patterns, build positive habits, and cultivate daily moments of wellbeing.',
    features: ['Daily Check in', 'Guided Tracks', 'Talk to Thera'],
  },
  'build_resilience': {
    description: 'Strengthen your ability to bounce back from setbacks with evidence-based techniques.',
    features: ['Guided Tracks', 'Skill Library', 'Peer Circles'],
  },
  'better_sleep': {
    description: 'Develop calming routines and address the thoughts that keep you up at night.',
    features: ['Skill Library', 'Daily Check in', 'Emergency Calm'],
  },
  'handle_burnout': {
    description: 'Recognise burnout patterns, protect your energy, and rebuild meaningful engagement.',
    features: ['Guided Tracks', 'Daily Check in', 'Peer Circles'],
  },
  'process_emotions': {
    description: 'Learn to sit with difficult feelings, name them, and move through them with more ease.',
    features: ['Talk to Thera', 'Daily Check in', 'Skill Library'],
  },
  'connect_with_others': {
    description: 'Find belonging in a safe community where vulnerability is strength.',
    features: ['Peer Circles', 'Talk to Thera', 'Guided Tracks'],
  },
};

const tagColors: Record<string, string> = {
  Core: 'bg-primary/10 text-primary',
  AI: 'bg-pink-500/10 text-pink-600',
  Tools: 'bg-orange-500/10 text-orange-600',
  Community: 'bg-purple-500/10 text-purple-600',
  Crisis: 'bg-red-500/10 text-red-600',
  Reflect: 'bg-indigo-500/10 text-indigo-600',
  Insights: 'bg-green-500/10 text-green-600',
  Professional: 'bg-teal-500/10 text-teal-600',
  Programme: 'bg-yellow-500/10 text-yellow-600',
};

export default function AppGuide() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const userGoals = profile?.onboarding_goals || [];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel="Back" iconClassName="h-5 w-5" />

          <div>
            <h1 className="text-lg font-semibold text-foreground">Explore Theralink</h1>
            <p className="text-xs text-muted-foreground">Everything available to support you</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-10">

        {/* All Features Grid */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">Everything Available to You</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {allFeatures.map((feature) => (
              <Card
                key={feature.title}
                className="cursor-pointer hover:bg-accent/50 hover:shadow-md transition-all border border-border group"
                onClick={() => navigate(feature.link)}
              >
                <CardContent className="py-4 px-4">
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-9 h-9 rounded-xl ${feature.bg} flex items-center justify-center`}>
                      <feature.icon className={`h-4.5 w-4.5 ${feature.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${tagColors[feature.tag] || 'bg-muted text-muted-foreground'}`}>
                          {feature.tag}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Feeling-based Pathways */}
        <section>
          <div className="flex items-center gap-2 mb-2">
            <Compass className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">Not sure where to start?</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Go by how you feel right now.</p>
          <FeelingPathways />
        </section>

        {/* Your Goals */}
        {userGoals.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Target className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Tailored for Your Goals</h2>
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
              <p>• <strong>Consistency over intensity</strong>. A 2-minute daily check in is more valuable than an hour once a month.</p>
              <p>• <strong>Start small</strong>. Pick one track or one skill and give it a proper try before exploring others.</p>
              <p>• <strong>Be honest</strong>. Your check ins are private. The more authentic your data, the better insights you'll receive.</p>
              <p>• <strong>Ask for help</strong>. Use the emergency calm tools whenever you need them. There's no threshold for "bad enough."</p>
            </CardContent>
          </Card>
        </section>
      </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
