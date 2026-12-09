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

import { momentImageForPath } from '@/lib/momentImages';

/** Plain names for each check-up, with a calm photo and how long it takes. */
const PLAIN: Record<AssessmentType, { name: string; minutes: string; photo: string }> = {
  phq9: { name: 'Mood check', minutes: '2 to 3 min', photo: 'low' },
  gad7: { name: 'Anxiety check', minutes: '2 min', photo: 'anxious' },
  who5: { name: 'Wellbeing check', minutes: '1 min', photo: 'starting-again' },
  dass21: { name: 'Mood, anxiety and stress', minutes: '5 min', photo: 'overwhelmed' },
  core10: { name: 'How you are coping', minutes: '3 min', photo: 'faraway' },
  ors: { name: 'Before a session', minutes: '1 min', photo: 'rest-guilt' },
  srs: { name: 'After a session', minutes: '1 min', photo: 'ground' },
};

const CHECKUP_GROUPS: { title: string; ids: AssessmentType[] }[] = [
  { title: 'Quick check-ups', ids: ['phq9', 'gad7', 'who5'] },
  { title: 'Longer check-ups', ids: ['dass21', 'core10'] },
  { title: 'For your therapy sessions', ids: ['ors', 'srs'] },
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
        <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <Link to="/dashboard" className="-ml-1 inline-flex h-10 items-center gap-1 rounded-lg px-1 text-sm text-muted-foreground hover:text-foreground" aria-label={t('assessmentsPage.back', 'Back')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/assessment/history" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-card-border bg-card px-4 text-[14px] font-semibold text-foreground hover:bg-muted">
              <History className="h-4 w-4" aria-hidden="true" />
              {t('assessmentsPage.pastResults', 'Past results')}
            </Link>
          </div>
          <h1 className="mt-3 font-display text-3xl text-foreground sm:text-4xl">{t('assessmentsPage.titlePlain', 'Check-ups')}</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            {t('assessmentsPage.introPlain', 'A few questions to see how you are doing. Private to you.')}
          </p>

          {CHECKUP_GROUPS.map((group) => (
            <section key={group.title} aria-labelledby={`checkups-${group.ids[0]}`} className="mt-8">
              <h2 id={`checkups-${group.ids[0]}`} className="font-display text-[22px] leading-tight text-foreground">{t(`assessmentsPage.groups.${group.ids[0]}`, group.title)}</h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {group.ids.map((id) => {
                  const plain = PLAIN[id];
                  const latest = getLatestAssessment(id);
                  const img = momentImageForPath(`/moments/${plain.photo}`);
                  return (
                    <Link
                      key={id}
                      to={`/assessment/${id}`}
                      className="tap group relative flex h-[150px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-card-border bg-card text-left shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {img && <img src={img} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
                      <span className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-transparent" aria-hidden="true" />
                      {latest && (
                        <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-lg bg-card px-2 py-0.5 text-[11px] font-semibold text-forest">
                          {t('assessmentsPage.lastResult', { result: getSeverityLabel(t, latest.severity, id === 'who5'), defaultValue: 'Last: {{result}}' })}
                        </span>
                      )}
                      <span className="relative p-3">
                        <span className="block font-display text-[17px] leading-tight text-background">{t(`assessmentsPage.plain.${id}`, plain.name)}</span>
                        <span className="mt-0.5 block text-[12px] text-background/85">{plain.minutes}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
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
