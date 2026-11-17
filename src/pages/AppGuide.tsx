import { Link, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useAuth } from '@/lib/auth';
import { BookOpen, Users, BarChart3, Heart, Brain, MessageCircle, Target, Compass, Activity, BookMarked, Shield, Zap, Search, FileText, TrendingUp, Wind } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { FeelingPathways } from '@/components/guide/FeelingPathways';
import { usePageMeta } from '@/hooks/usePageMeta';

const getAllFeatures = (t: TFunction) => [
  {
    icon: BarChart3,
    title: t('appGuidePage.features.dailyCheckIn.title'),
    description: t('appGuidePage.features.dailyCheckIn.description'),
    link: '/check-in',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    tag: 'Core',
  },
  {
    icon: MessageCircle,
    title: t('appGuidePage.features.talkToThera.title'),
    description: t('appGuidePage.features.talkToThera.description'),
    link: '/support-chat',
    color: 'text-pink-500',
    bg: 'bg-pink-500/10',
    tag: 'AI',
  },
  {
    icon: Brain,
    title: t('appGuidePage.features.skillLibrary.title'),
    description: t('appGuidePage.features.skillLibrary.description'),
    link: '/skill-library',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    tag: 'Tools',
  },
  {
    icon: BookOpen,
    title: t('appGuidePage.features.guidedTracks.title'),
    description: t('appGuidePage.features.guidedTracks.description'),
    link: '/tracks',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    tag: 'Core',
  },
  {
    icon: Users,
    title: t('appGuidePage.features.peerCircles.title'),
    description: t('appGuidePage.features.peerCircles.description'),
    link: '/circles',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    tag: 'Community',
  },
  {
    icon: Heart,
    title: t('appGuidePage.features.emergencyCalm.title'),
    description: t('appGuidePage.features.emergencyCalm.description'),
    link: '/emergency-calm',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    tag: 'Crisis',
  },
  {
    icon: BookMarked,
    title: t('appGuidePage.features.journal.title'),
    description: t('appGuidePage.features.journal.description'),
    link: '/journal',
    color: 'text-sky-500',
    bg: 'bg-sky-500/10',
    tag: 'Reflect',
  },
  {
    icon: TrendingUp,
    title: t('appGuidePage.features.myProgress.title'),
    description: t('appGuidePage.features.myProgress.description'),
    link: '/progress',
    color: 'text-green-500',
    bg: 'bg-green-500/10',
    tag: 'Insights',
  },
  {
    icon: FileText,
    title: t('appGuidePage.features.reflections.title'),
    description: t('appGuidePage.features.reflections.description'),
    link: '/reflections',
    color: 'text-indigo-500',
    bg: 'bg-indigo-500/10',
    tag: 'Reflect',
  },
  {
    icon: Search,
    title: t('appGuidePage.features.findTherapist.title'),
    description: t('appGuidePage.features.findTherapist.description'),
    link: '/therapists',
    color: 'text-teal-500',
    bg: 'bg-teal-500/10',
    tag: 'Professional',
  },
  {
    icon: Zap,
    title: t('appGuidePage.features.stabilitySprint.title'),
    description: t('appGuidePage.features.stabilitySprint.description'),
    link: '/sprint',
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
    tag: 'Programme',
  },
  {
    icon: Shield,
    title: t('appGuidePage.features.getHelp.title'),
    description: t('appGuidePage.features.getHelp.description'),
    link: '/get-help',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    tag: 'Crisis',
  },
  {
    icon: Wind,
    title: t('appGuidePage.features.breathingExercises.title'),
    description: t('appGuidePage.features.breathingExercises.description'),
    link: '/skill-library',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
    tag: 'Tools',
  },
  {
    icon: Activity,
    title: t('appGuidePage.features.moodInsights.title'),
    description: t('appGuidePage.features.moodInsights.description'),
    link: '/progress',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
    tag: 'AI',
  },
];

const getGoalMapping = (t: TFunction): Record<string, { description: string; features: string[] }> => ({
  'manage_anxiety': {
    description: t('appGuidePage.goals.manageAnxiety'),
    features: [t('appGuidePage.features.guidedTracks.title'), t('appGuidePage.features.skillLibrary.title'), t('appGuidePage.features.dailyCheckIn.title')],
  },
  'reduce_stress': {
    description: t('appGuidePage.goals.reduceStress'),
    features: [t('appGuidePage.features.dailyCheckIn.title'), t('appGuidePage.features.skillLibrary.title'), t('appGuidePage.features.emergencyCalm.title')],
  },
  'improve_mood': {
    description: t('appGuidePage.goals.improveMood'),
    features: [t('appGuidePage.features.dailyCheckIn.title'), t('appGuidePage.features.guidedTracks.title'), t('appGuidePage.features.talkToThera.title')],
  },
  'build_resilience': {
    description: t('appGuidePage.goals.buildResilience'),
    features: [t('appGuidePage.features.guidedTracks.title'), t('appGuidePage.features.skillLibrary.title'), t('appGuidePage.features.peerCircles.title')],
  },
  'better_sleep': {
    description: t('appGuidePage.goals.betterSleep'),
    features: [t('appGuidePage.features.skillLibrary.title'), t('appGuidePage.features.dailyCheckIn.title'), t('appGuidePage.features.emergencyCalm.title')],
  },
  'handle_burnout': {
    description: t('appGuidePage.goals.handleBurnout'),
    features: [t('appGuidePage.features.guidedTracks.title'), t('appGuidePage.features.dailyCheckIn.title'), t('appGuidePage.features.peerCircles.title')],
  },
  'process_emotions': {
    description: t('appGuidePage.goals.processEmotions'),
    features: [t('appGuidePage.features.talkToThera.title'), t('appGuidePage.features.dailyCheckIn.title'), t('appGuidePage.features.skillLibrary.title')],
  },
  'connect_with_others': {
    description: t('appGuidePage.goals.connectWithOthers'),
    features: [t('appGuidePage.features.peerCircles.title'), t('appGuidePage.features.talkToThera.title'), t('appGuidePage.features.guidedTracks.title')],
  },
});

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
  const { t } = useTranslation('common');
  const { profile } = useAuth();
  const navigate = useNavigate();
  usePageMeta({
    title: t('appGuidePage.meta.title'),
    description: t('appGuidePage.meta.description'),
  });

  const userGoals = profile?.onboarding_goals || [];
  const allFeatures = getAllFeatures(t);
  const goalMapping = getGoalMapping(t);
  const tagLabels: Record<string, string> = {
    Core: t('appGuidePage.tags.core'),
    AI: t('appGuidePage.tags.ai'),
    Tools: t('appGuidePage.tags.tools'),
    Community: t('appGuidePage.tags.community'),
    Crisis: t('appGuidePage.tags.crisis'),
    Reflect: t('appGuidePage.tags.reflect'),
    Insights: t('appGuidePage.tags.insights'),
    Professional: t('appGuidePage.tags.professional'),
    Programme: t('appGuidePage.tags.programme'),
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel="Back" iconClassName="h-5 w-5" />

          <div>
            <h1 className="text-lg font-semibold text-foreground">{t('appGuidePage.title')}</h1>
            <p className="text-xs text-muted-foreground">{t('appGuidePage.subtitle')}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-10">

        {/* Introduction */}
        <section aria-labelledby="guide-intro-heading" className="max-w-3xl">
          <h2 id="guide-intro-heading" className="text-xl font-semibold text-foreground mb-3">
            {t('appGuidePage.intro.heading')}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{t('appGuidePage.intro.body')}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <li key={n} className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-sm font-semibold text-foreground mb-1">{t(`appGuidePage.intro.point${n}Title`)}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{t(`appGuidePage.intro.point${n}Body`)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            {t('appGuidePage.intro.safety')}{' '}
            <Link to="/get-help" className="font-medium text-primary underline underline-offset-2 hover:no-underline">
              {t('appGuidePage.intro.safetyLink')}
            </Link>
          </p>
        </section>

        {/* All Features Grid */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <TheralinkMark className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">{t('appGuidePage.everythingAvailable')}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {allFeatures.map((feature) => (
              <Card
                key={feature.title}
                className="cursor-pointer hover:bg-accent/50 hover:shadow-lift transition-all border border-border group"
                onClick={() => navigate(feature.link)}
              >
                <CardContent className="py-4 px-4">
                  <div className="flex items-start gap-3">
                    <div className={`shrink-0 w-9 h-9 rounded-xl ${feature.bg} flex items-center justify-center`}>
                      <feature.icon className={`h-4.5 w-4.5 ${feature.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${tagColors[feature.tag] || 'bg-muted text-muted-foreground'}`}>
                          {tagLabels[feature.tag] || feature.tag}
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
            <h2 className="text-xl font-semibold text-foreground">{t('appGuidePage.notSureWhereToStart')}</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">{t('appGuidePage.goByHowYouFeel')}</p>
          <FeelingPathways />
        </section>

        {/* Your Goals */}
        {userGoals.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Target className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">{t('appGuidePage.tailoredForGoals')}</h2>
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
                {t('appGuidePage.tipsTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• <Trans t={t} i18nKey="appGuidePage.tips.consistency" components={{ strong: <strong /> }} /></p>
              <p>• <Trans t={t} i18nKey="appGuidePage.tips.startSmall" components={{ strong: <strong /> }} /></p>
              <p>• <Trans t={t} i18nKey="appGuidePage.tips.beHonest" components={{ strong: <strong /> }} /></p>
              <p>• <Trans t={t} i18nKey="appGuidePage.tips.askForHelp" components={{ strong: <strong /> }} /></p>
            </CardContent>
          </Card>
        </section>
      </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
