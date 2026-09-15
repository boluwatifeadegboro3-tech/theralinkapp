import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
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
} from '@/hooks/useClinicalAssessments';

const VALID_TYPES: AssessmentType[] = ['phq9', 'gad7', 'who5', 'dass21', 'core10', 'ors', 'srs'];

const ASSESSMENT_TILES = [
  {
    type: 'phq9' as AssessmentType,
    icon: Heart,
    iconColor: 'text-rose-500',
    badge: 'Depression',
    description: 'Patient Health Questionnaire-9. Gold-standard depression screening',
  },
  {
    type: 'gad7' as AssessmentType,
    icon: Brain,
    iconColor: 'text-blue-500',
    badge: 'Anxiety',
    description: 'Generalized Anxiety Disorder-7. Validated anxiety severity measure',
  },
  {
    type: 'who5' as AssessmentType,
    icon: Smile,
    iconColor: 'text-emerald-500',
    badge: 'Wellbeing',
    description: 'WHO Wellbeing Index. Positive psychological wellbeing',
  },
  {
    type: 'dass21' as AssessmentType,
    icon: Activity,
    iconColor: 'text-violet-500',
    badge: 'Depression · Anxiety · Stress',
    description: 'DASS-21. Three validated subscales in one comprehensive assessment',
  },
  {
    type: 'core10' as AssessmentType,
    icon: BarChart2,
    iconColor: 'text-amber-500',
    badge: 'Psychological distress',
    description: 'CORE-10. BACP-aligned distress measure widely used in UK therapy',
  },
  {
    type: 'ors' as AssessmentType,
    icon: Gauge,
    iconColor: 'text-teal-500',
    badge: 'Session outcome',
    description: 'ORS. Quick 4-item outcome measure for the start of each session',
  },
  {
    type: 'srs' as AssessmentType,
    icon: MessageCircle,
    iconColor: 'text-cyan-500',
    badge: 'Therapeutic alliance',
    description: 'SRS. Quick 4-item alliance measure for the end of each session',
  },
];

export default function Assessment() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const isHistoryView = type === 'history';
  const assessmentType = VALID_TYPES.includes(type as AssessmentType)
    ? (type as AssessmentType)
    : null;

  const { assessments, loading, getLatestAssessment, getAssessmentsByType, refetch } = useClinicalAssessments();

  usePageMeta({
    title: isHistoryView
      ? 'Assessment History'
      : assessmentType
      ? `${getAssessmentInfo(assessmentType).name} Assessment`
      : 'Clinical Assessments',
    description: 'Track your mental health with validated clinical screening tools',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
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
            <h1 className="text-base font-bold text-primary">Assessment History</h1>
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
            <h1 className="text-base font-bold text-primary">Clinical Assessments</h1>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          <div className="max-w-2xl mx-auto space-y-5">
            <p className="text-sm text-muted-foreground">
              Evidence-based screening tools. Results are private and only shared with your connected therapist.
            </p>

            <div className="grid gap-3">
              {ASSESSMENT_TILES.map(({ type: t, icon: Icon, iconColor, badge, description }) => {
                const info = getAssessmentInfo(t);
                const latest = getLatestAssessment(t);
                return (
                  <Link to={`/assessment/${t}`} key={t}>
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
                            Last score: <strong>{latest.total_score}</strong> · {latest.severity}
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
                      View all history
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Review past assessments and track your progress over time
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
  const info = getAssessmentInfo(assessmentType);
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
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
              <Link to="/assessment/history">
                <Button variant="outline">
                  <History className="h-4 w-4 mr-2" />
                  View History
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
                  {info.description}. This assessment takes about {info.questions.length <= 10 ? '2–3' : '5'} minutes.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-4 rounded-xl space-y-2 text-sm">
                  <p>
                    {/* no-dashes-allow (numeric range 0–max) */}
                    <strong>{info.questions.length} questions</strong>. each scored 0–{info.responseOptions[info.responseOptions.length - 1].value}, max {info.maxScore}.
                    {info.isInverted && ' Higher scores indicate better wellbeing.'}
                    {info.isDASS21 && ' Three subscales: Depression, Anxiety, and Stress.'}
                    {info.isCORE10 && ' Mean score of ≤1.0 is within healthy range.'}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Your responses are private and only visible to you and any therapist you're connected with.
                  </p>
                </div>

                {latestAssessment && (
                  <div className="p-4 border border-border rounded-xl">
                    <p className="text-xs text-muted-foreground mb-1">Previous result</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">
                        Score: <strong>{latestAssessment.total_score}/{info.maxScore}</strong>
                        <span className="ml-2 text-muted-foreground capitalize">({latestAssessment.severity.replace('_', ' ')})</span>
                      </span>
                      <Link to="/assessment/history">
                        <Button variant="link" size="sm" className="text-xs">History</Button>
                      </Link>
                    </div>
                  </div>
                )}

                <div className="flex justify-center gap-4">
                  <Link to="/assessment">
                    <Button variant="outline">Cancel</Button>
                  </Link>
                  <Button onClick={() => setShowQuestionnaire(true)}>
                    {latestAssessment ? 'Retake Assessment' : 'Start Assessment'}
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
