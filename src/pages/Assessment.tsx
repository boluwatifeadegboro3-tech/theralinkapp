import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, Brain, Heart, History, Smile, Activity, BarChart2, Gauge, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import {
  AssessmentQuestionnaire,
  AssessmentResults,
  AssessmentHistory,
} from '@/components/assessments';
import {
  useClinicalAssessments,
  AssessmentType,
  getAssessmentInfo,
  getSeverityLabel,
} from '@/hooks/useClinicalAssessments';

const VALID_TYPES: AssessmentType[] = ['phq9', 'gad7', 'who5', 'dass21', 'core10', 'ors', 'srs'];

const getAssessmentTiles = (t: TFunction) => [
  {
    type: 'phq9' as AssessmentType,
    icon: Heart,
    iconColor: 'text-rose-500',
    badge: t('assessmentsPage.badges.depression'),
    description: t('assessmentsPage.descriptions.phq9'),
  },
  {
    type: 'gad7' as AssessmentType,
    icon: Brain,
    iconColor: 'text-blue-500',
    badge: t('assessmentsPage.badges.anxiety'),
    description: t('assessmentsPage.descriptions.gad7'),
  },
  {
    type: 'who5' as AssessmentType,
    icon: Smile,
    iconColor: 'text-emerald-500',
    badge: t('assessmentsPage.badges.wellbeing'),
    description: t('assessmentsPage.descriptions.who5'),
  },
  {
    type: 'dass21' as AssessmentType,
    icon: Activity,
    iconColor: 'text-violet-500',
    badge: t('assessmentsPage.badges.dass21'),
    description: t('assessmentsPage.descriptions.dass21'),
  },
  {
    type: 'core10' as AssessmentType,
    icon: BarChart2,
    iconColor: 'text-amber-500',
    badge: t('assessmentsPage.badges.core10'),
    description: t('assessmentsPage.descriptions.core10'),
  },
  {
    type: 'ors' as AssessmentType,
    icon: Gauge,
    iconColor: 'text-teal-500',
    badge: t('assessmentsPage.badges.ors'),
    description: t('assessmentsPage.descriptions.ors'),
  },
  {
    type: 'srs' as AssessmentType,
    icon: MessageCircle,
    iconColor: 'text-cyan-500',
    badge: t('assessmentsPage.badges.srs'),
    description: t('assessmentsPage.descriptions.srs'),
  },
];

export default function Assessment() {
  const { t } = useTranslation('assessments');
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const ASSESSMENT_TILES = getAssessmentTiles(t);

  const isHistoryView = type === 'history';
  const assessmentType = VALID_TYPES.includes(type as AssessmentType)
    ? (type as AssessmentType)
    : null;

  const { assessments, loading, getLatestAssessment, getAssessmentsByType, refetch } = useClinicalAssessments();

  usePageMeta({
    title: isHistoryView
      ? t('assessmentsPage.historyTitle')
      : assessmentType
      ? t('assessmentsPage.assessmentMetaTitle', { name: getAssessmentInfo(t, assessmentType).name })
      : t('title'),
    description: t('assessmentsPage.metaDescription'),
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <BrandLoader className="h-8 w-8" />
      </div>
    );
  }

  if (!user) return null;

  // History view
  if (isHistoryView) {
    return (
      <div className="min-h-screen bg-background pb-28 md:pb-8">
        <DesktopShell>
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <TheralinkLogo size="sm" />
            </div>
            <h1 className="text-base font-bold text-primary">{t('assessmentsPage.historyTitle')}</h1>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <AssessmentHistory assessments={assessments} />
        </main>
        </DesktopShell>
        <MobileBottomNav />
      </div>
    );
  }

  // Assessment list (index)
  if (!assessmentType) {
    return (
      <div className="min-h-screen bg-background pb-28 md:pb-8">
        <DesktopShell>
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <TheralinkLogo size="sm" />
            </div>
            <h1 className="text-base font-bold text-primary">{t('title')}</h1>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          <div className="max-w-2xl mx-auto space-y-5">
            <p className="text-sm text-muted-foreground">
              {t('assessmentsPage.intro')}
            </p>

            <div className="grid gap-3">
              {ASSESSMENT_TILES.map(({ type: assessmentT, icon: Icon, iconColor, badge, description }) => {
                const info = getAssessmentInfo(t, assessmentT);
                const latest = getLatestAssessment(assessmentT);
                return (
                  <Link to={`/assessment/${assessmentT}`} key={assessmentT}>
                    <Card className="cursor-pointer hover:border-primary/40 hover:bg-primary/[0.02] transition-all">
                      <CardHeader className="pb-2 pt-4 px-4">
                        <CardTitle className="flex items-center gap-2 text-sm font-bold">
                          <Icon className={`h-4 w-4 ${iconColor}`} />
                          {info.name}
                          <span className="ml-auto text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                            {badge}
                          </span>
                        </CardTitle>
                        <CardDescription className="text-xs">{description}</CardDescription>
                      </CardHeader>
                      {latest && (
                        <CardContent className="pb-3 px-4 pt-0">
                          <p className="text-xs text-muted-foreground">
                            {t('assessmentsPage.lastScore')} <strong>{latest.total_score}</strong> · {getSeverityLabel(t, latest.severity, assessmentT === 'who5')}
                          </p>
                        </CardContent>
                      )}
                    </Card>
                  </Link>
                );
              })}

              <Link to="/assessment/history">
                <Card className="cursor-pointer hover:border-primary/40 hover:bg-primary/[0.02] transition-all">
                  <CardHeader className="pb-3 pt-4 px-4">
                    <CardTitle className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                      <History className="h-4 w-4" />
                      {t('assessmentsPage.viewAllHistory')}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {t('assessmentsPage.viewAllHistoryDesc')}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </div>
          </div>
        </main>
        </DesktopShell>

        <MobileBottomNav />
      </div>
    );
  }

  // Specific assessment view
  const info = getAssessmentInfo(t, assessmentType);
  const latestAssessment = getLatestAssessment(assessmentType);
  const previousAssessments = getAssessmentsByType(assessmentType);
  const previousAssessment = previousAssessments.length > 1 ? previousAssessments[1] : undefined;

  const handleComplete = () => {
    setShowQuestionnaire(false);
    setJustCompleted(true);
    refetch();
  };

  const tile = ASSESSMENT_TILES.find((t) => t.type === assessmentType);
  const Icon = tile?.icon ?? Brain;
  const iconColor = tile?.iconColor ?? 'text-primary';

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-8">
      <DesktopShell>
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/assessment">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <TheralinkLogo size="sm" />
          </div>
          <h1 className="text-base font-bold text-primary">{info.name}</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {showQuestionnaire ? (
          <AssessmentQuestionnaire
            type={assessmentType}
            onComplete={handleComplete}
            onCancel={() => setShowQuestionnaire(false)}
          />
        ) : justCompleted && latestAssessment ? (
          <div className="max-w-2xl mx-auto space-y-6">
            <AssessmentResults
              assessment={latestAssessment}
              previousAssessment={previousAssessment}
              onRetake={() => setShowQuestionnaire(true)}
            />
            <div className="flex justify-center gap-4">
              <Link to="/dashboard">
                <Button variant="outline">{t('backToDashboard')}</Button>
              </Link>
              <Link to="/assessment/history">
                <Button variant="outline">
                  <History className="h-4 w-4 mr-2" />
                  {t('assessmentsPage.viewHistory')}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-4 rounded-full bg-primary/10 w-fit">
                  <Icon className={`h-8 w-8 ${iconColor}`} />
                </div>
                <CardTitle className="text-base font-bold">{info.fullName}</CardTitle>
                <CardDescription className="max-w-md mx-auto text-sm">
                  {info.description}. {t('assessmentsPage.takesAbout', { minutes: info.questions.length <= 10 ? '2–3' : '5' })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-4 rounded-xl space-y-2 text-sm">
                  <p>
                    {/* no-dashes-allow (numeric range 0–max) */}
                    <strong>{t('assessmentsPage.questionsCount', { count: info.questions.length })}</strong>. {t('assessmentsPage.scoredRange', { max: info.responseOptions[info.responseOptions.length - 1].value, maxScore: info.maxScore })}
                    {info.isInverted && ` ${t('assessmentsPage.higherScoresBetter')}`}
                    {info.isDASS21 && ` ${t('assessmentsPage.threeSubscales')}`}
                    {info.isCORE10 && ` ${t('assessmentsPage.core10Range')}`}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {t('assessmentsPage.privacyNote')}
                  </p>
                </div>

                {latestAssessment && (
                  <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">{t('assessmentsPage.previousResult')}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">
                        {t('results.score')}: <strong>{latestAssessment.total_score}/{info.maxScore}</strong>
                        <span className="ml-2 text-muted-foreground capitalize">({latestAssessment.severity.replace('_', ' ')})</span>
                      </span>
                      <Link to="/assessment/history">
                        <Button variant="link" size="sm" className="text-xs">{t('results.history')}</Button>
                      </Link>
                    </div>
                  </CardContent>
                  </Card>
                )}

                <div className="flex justify-center gap-4">
                  <Link to="/assessment">
                    <Button variant="outline">{t('assessmentsPage.cancel')}</Button>
                  </Link>
                  <Button onClick={() => setShowQuestionnaire(true)}>
                    {latestAssessment ? t('retake') : t('start')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
