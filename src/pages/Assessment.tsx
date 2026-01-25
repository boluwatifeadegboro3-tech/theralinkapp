import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Brain, Heart, History, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { MobileBottomNav } from '@/components/MobileBottomNav';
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

export default function Assessment() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  
  const isHistoryView = type === 'history';
  const assessmentType = (type === 'phq9' || type === 'gad7' || type === 'who5') ? type as AssessmentType : null;
  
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
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-28 md:pb-8">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <TheralinkLogo size="sm" />
            </div>
            <h1 className="text-lg font-semibold">Assessment History</h1>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          <AssessmentHistory assessments={assessments} />
        </main>

        <MobileBottomNav />
      </div>
    );
  }

  // Invalid type
  if (!assessmentType) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-28 md:pb-8">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <TheralinkLogo size="sm" />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-center">Clinical Assessments</h1>
            <p className="text-center text-muted-foreground">
              Choose an assessment to track your mental health
            </p>

            <div className="grid gap-4">
              <Link to="/assessment/phq9">
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-rose-500" />
                      PHQ-9 (Depression)
                    </CardTitle>
                    <CardDescription>
                      Patient Health Questionnaire-9 — A validated screening tool for depression severity
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to="/assessment/gad7">
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5 text-blue-500" />
                      GAD-7 (Anxiety)
                    </CardTitle>
                    <CardDescription>
                      Generalized Anxiety Disorder-7 — A validated screening tool for anxiety severity
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to="/assessment/who5">
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Smile className="h-5 w-5 text-emerald-500" />
                      WHO-5 (Well-Being)
                    </CardTitle>
                    <CardDescription>
                      WHO Well-Being Index — Track your overall psychological well-being
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link to="/assessment/history">
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <History className="h-5 w-5 text-primary" />
                      View History
                    </CardTitle>
                    <CardDescription>
                      Review your past assessments and track your progress over time
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </div>
          </div>
        </main>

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

  const Icon = assessmentType === 'phq9' ? Heart : assessmentType === 'who5' ? Smile : Brain;
  const iconColor = assessmentType === 'phq9' ? 'text-rose-500' : assessmentType === 'who5' ? 'text-emerald-500' : 'text-blue-500';
  const isWho5 = assessmentType === 'who5';

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-28 md:pb-8">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <TheralinkLogo size="sm" />
          </div>
          <h1 className="text-lg font-semibold">{info.name} Assessment</h1>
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
                <CardTitle>{info.fullName}</CardTitle>
                <CardDescription className="max-w-md mx-auto">
                  {info.description}. This assessment takes about 2-3 minutes to complete.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
                  <p>
                    <strong>How it works:</strong> You'll answer {info.questions.length} questions about 
                    how you've been feeling over the past 2 weeks.
                  </p>
                  <p>
                    <strong>Scoring:</strong> Each question is scored 0-{isWho5 ? '5' : '3'}, with a maximum score of {info.maxScore}.
                    {isWho5 && ' Higher scores indicate better well-being.'}
                  </p>
                  <p>
                    <strong>Privacy:</strong> Your responses are private and only visible to you and 
                    any therapist you're connected with.
                  </p>
                </div>

                {latestAssessment && (
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">Your last assessment:</p>
                    <div className="flex items-center justify-between">
                      <span>
                        Score: <strong>{latestAssessment.total_score}/{info.maxScore}</strong>
                      </span>
                      <Link to="/assessment/history">
                        <Button variant="link" size="sm">
                          View History
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}

                <div className="flex justify-center gap-4">
                  <Link to="/dashboard">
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

      <MobileBottomNav />
    </div>
  );
}
