import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Battery, BatteryLow, BatteryWarning, ChevronRight, RotateCcw, TrendingDown, History } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useEntryIdHighlight } from '@/hooks/useEntryIdHighlight';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { dateLanguage } from '@/lib/dateFormat';

interface Assessment {
  id: string;
  overload_score: number;
  under_recovery_score: number;
  meaning_erosion_score: number;
  total_score: number;
  primary_type: string | null;
  created_at: string;
}

const QUESTIONS = [
  // Overload questions (0-2)
  { id: 'q1', category: 'overload', text: 'I feel like I have too many responsibilities right now.' },
  { id: 'q2', category: 'overload', text: 'I struggle to complete tasks that used to feel manageable.' },
  { id: 'q3', category: 'overload', text: 'I feel overwhelmed by my to-do list.' },
  
  // Under-recovery questions (3-5)
  { id: 'q4', category: 'recovery', text: 'I don\'t have enough time for rest or hobbies.' },
  { id: 'q5', category: 'recovery', text: 'Even after sleeping, I still feel tired.' },
  { id: 'q6', category: 'recovery', text: 'I can\'t remember the last time I felt truly relaxed.' },
  
  // Meaning erosion questions (6-8)
  { id: 'q7', category: 'meaning', text: 'My work feels meaningless or pointless.' },
  { id: 'q8', category: 'meaning', text: 'I feel disconnected from why I started doing what I do.' },
  { id: 'q9', category: 'meaning', text: 'I go through the motions without feeling engaged.' },
];

const RESPONSE_OPTIONS = [
  { value: '0', label: 'Not at all' },
  { value: '1', label: 'Rarely' },
  { value: '2', label: 'Sometimes' },
  { value: '3', label: 'Often' },
  { value: '4', label: 'Always' },
];

const RESPONSE_OPTION_KEYS: Record<string, string> = {
  '0': 'notAtAll',
  '1': 'rarely',
  '2': 'sometimes',
  '3': 'often',
  '4': 'always',
};

export function BurnoutDiagnostic() {
  const { t } = useTranslation(['tools', 'common']);
  const { user } = useAuth();
  const [step, setStep] = useState(-1); // -1 = intro, 0-8 = questions, 9 = results
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Assessment | null>(null);
  const [history, setHistory] = useState<Assessment[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const { entryId, register, tryHighlight } = useEntryIdHighlight();

  const fetchHistory = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('burnout_assessments')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (data) {
      setHistory(data);
    }
  };

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState inside fetchHistory runs after its awaited Supabase call resolves, not synchronously in this effect
      fetchHistory();
    }
  }, [user]);

  useEffect(() => {
    if (entryId && history.some((h) => h.id === entryId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- responds to entryId deep-link matching a fetched history item; a separate effect (below) reacts to this transition to call tryHighlight, so this can't be collapsed into render-derived state without restructuring both together
      setShowHistory(true);
    }
  }, [entryId, history]);

  useEffect(() => {
    if (showHistory) tryHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showHistory, history]);

  const calculateScores = () => {
    const overloadSum = ['q1', 'q2', 'q3'].reduce((sum, q) => sum + (answers[q] || 0), 0);
    const recoverySum = ['q4', 'q5', 'q6'].reduce((sum, q) => sum + (answers[q] || 0), 0);
    const meaningSum = ['q7', 'q8', 'q9'].reduce((sum, q) => sum + (answers[q] || 0), 0);

    // Convert to 0-100 scale (each category has 3 questions, max 4 each = 12 max per category)
    const overloadScore = Math.round((overloadSum / 12) * 100);
    const recoveryScore = Math.round((recoverySum / 12) * 100);
    const meaningScore = Math.round((meaningSum / 12) * 100);
    const totalScore = Math.round(((overloadSum + recoverySum + meaningSum) / 36) * 100);

    // Determine primary type
    let primaryType = 'balanced';
    const maxScore = Math.max(overloadScore, recoveryScore, meaningScore);
    if (maxScore > 50) {
      if (overloadScore === maxScore) primaryType = 'overload';
      else if (recoveryScore === maxScore) primaryType = 'under_recovery';
      else if (meaningScore === maxScore) primaryType = 'meaning_erosion';
    }

    return {
      overload_score: overloadScore,
      under_recovery_score: recoveryScore,
      meaning_erosion_score: meaningScore,
      total_score: totalScore,
      primary_type: primaryType,
    };
  };

  const saveAssessment = async () => {
    if (!user) return;
    setLoading(true);

    const scores = calculateScores();
    
    const { data, error } = await supabase
      .from('burnout_assessments')
      .insert({
        user_id: user.id,
        ...scores,
        recommendations: getRecommendations(scores.primary_type, scores.total_score, t),
      })
      .select()
      .single();

    if (error) {
      toast({ title: t('burnoutDiagnostic.saveFailed', 'Failed to save assessment'), variant: 'destructive' });
    } else {
      setResults(data);
      setStep(9);
      notifySaved(t('burnoutDiagnostic.savedTitle', 'Assessment saved'));
      fetchHistory();
    }
    setLoading(false);
  };

  const getRecommendations = (type: string, totalScore: number, t: TFunction) => {
    const recs: string[] = [];

    if (type === 'overload') {
      recs.push(...(t('burnoutDiagnostic.recommendations.overload', { returnObjects: true }) as string[]));
    } else if (type === 'under_recovery') {
      recs.push(...(t('burnoutDiagnostic.recommendations.underRecovery', { returnObjects: true }) as string[]));
    } else if (type === 'meaning_erosion') {
      recs.push(...(t('burnoutDiagnostic.recommendations.meaningErosion', { returnObjects: true }) as string[]));
    }

    if (totalScore > 70) {
      recs.push(...(t('burnoutDiagnostic.recommendations.highScore', { returnObjects: true }) as string[]));
    }

    return recs;
  };

  const getBurnoutLevel = (score: number, t: TFunction) => {
    if (score < 25) return { label: t('burnoutDiagnostic.riskLevels.low', 'Low Risk'), desc: t('burnoutDiagnostic.riskLevels.lowDesc', 'Your answers suggest things are mostly manageable right now.'), color: 'text-emerald-600', icon: Battery };
    if (score < 50) return { label: t('burnoutDiagnostic.riskLevels.moderate', 'Moderate Risk'), desc: t('burnoutDiagnostic.riskLevels.moderateDesc', "Some real strain is showing. Worth a few small changes before it builds further."), color: 'text-amber-600', icon: BatteryWarning };
    if (score < 75) return { label: t('burnoutDiagnostic.riskLevels.high', 'High Risk'), desc: t('burnoutDiagnostic.riskLevels.highDesc', "This is a lot to be carrying. The steps below are worth acting on, not just reading."), color: 'text-orange-600', icon: BatteryLow };
    return { label: t('burnoutDiagnostic.riskLevels.critical', 'Critical'), desc: t('burnoutDiagnostic.riskLevels.criticalDesc', "Your answers describe a level of strain that's hard to sustain. Please also consider talking to your therapist or another professional about this."), color: 'text-rose-600', icon: TrendingDown };
  };

  const DIMENSION_I18N: Record<string, { labelKey: string; descKey: string; fallbackLabel: string; fallbackDesc: string }> = {
    overload: { labelKey: 'burnoutDiagnostic.dimensions.overload.label', descKey: 'burnoutDiagnostic.dimensions.overload.desc', fallbackLabel: 'Overload', fallbackDesc: 'Too much demand, too little capacity' },
    under_recovery: { labelKey: 'burnoutDiagnostic.dimensions.underRecovery.label', descKey: 'burnoutDiagnostic.dimensions.underRecovery.desc', fallbackLabel: 'Under-recovery', fallbackDesc: 'Insufficient rest and restoration' },
    meaning_erosion: { labelKey: 'burnoutDiagnostic.dimensions.meaningErosion.label', descKey: 'burnoutDiagnostic.dimensions.meaningErosion.desc', fallbackLabel: 'Meaning erosion', fallbackDesc: 'Disconnection from purpose' },
  };

  const handleAnswer = (value: string) => {
    const question = QUESTIONS[step];
    setAnswers({ ...answers, [question.id]: parseInt(value) });
  };

  const handleNext = () => {
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      saveAssessment();
    }
  };

  const reset = () => {
    setStep(-1);
    setAnswers({});
    setResults(null);
  };

  if (showHistory) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              {t('burnoutDiagnostic.historyTitle', 'Assessment History')}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)}>
              {t('common:actions.back')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t('burnoutDiagnostic.noPreviousAssessments', 'No previous assessments.')}
            </p>
          ) : (
            <div className="space-y-4">
              {history.map((assessment) => {
                const level = getBurnoutLevel(assessment.total_score, t);
                return (
                  <div key={assessment.id} ref={register(assessment.id)} className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">
                        {new Date(assessment.created_at).toLocaleDateString(dateLanguage())}
                      </span>
                      <Badge variant="outline" className={level.color}>
                        {level.label} ({assessment.total_score}%)
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center p-2 bg-muted/50 rounded">
                        <div className="font-medium">{assessment.overload_score}%</div>
                        <div className="text-muted-foreground">{t('burnoutDiagnostic.dimensions.overload.label', 'Overload')}</div>
                      </div>
                      <div className="text-center p-2 bg-muted/50 rounded">
                        <div className="font-medium">{assessment.under_recovery_score}%</div>
                        <div className="text-muted-foreground">{t('burnoutDiagnostic.dimensions.underRecovery.label', 'Under-recovery')}</div>
                      </div>
                      <div className="text-center p-2 bg-muted/50 rounded">
                        <div className="font-medium">{assessment.meaning_erosion_score}%</div>
                        <div className="text-muted-foreground">{t('burnoutDiagnostic.historyMeaningShort', 'Meaning')}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Intro screen
  if (step === -1) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Battery className="h-5 w-5 text-primary" />
            {t('burnoutDiagnostic.title', 'Burnout Diagnostic')}
          </CardTitle>
          <CardDescription>
            {t('burnoutDiagnostic.description', 'A 2-3 minute assessment to understand your current burnout risk.')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ToolHowToCard foldSummary howTo={{
            summary: t('burnoutDiagnostic.howToSummary', 'This assessment measures burnout across three dimensions so you can see what is actually driving it, not just that you feel burnt out.'),
            steps: t('burnoutDiagnostic.howToSteps', { returnObjects: true, defaultValue: [
              'Answer honestly based on how you have felt recently, not how you think you should feel.',
              'Go through all nine questions — each one feeds into one of the three dimensions below.',
              'Review your results and the recommended next steps for your primary dimension.',
              'Retake it periodically and check your history to see whether things are improving.',
            ] }) as string[],
          }} />
          <div className="p-4 bg-muted/50 rounded-lg text-sm">
            <p className="font-medium mb-2">{t('burnoutDiagnostic.introListLabel', 'This assessment evaluates three burnout dimensions:')}</p>
            <ul className="space-y-1 text-muted-foreground">
              <li><strong>{t('burnoutDiagnostic.dimensions.overload.label', 'Overload')}:</strong> {t('burnoutDiagnostic.dimensions.overload.desc', 'Too much demand, too little capacity')}</li>
              <li><strong>{t('burnoutDiagnostic.dimensions.underRecovery.label', 'Under-recovery')}:</strong> {t('burnoutDiagnostic.dimensions.underRecovery.desc', 'Insufficient rest and restoration')}</li>
              <li><strong>{t('burnoutDiagnostic.dimensions.meaningErosion.label', 'Meaning erosion')}:</strong> {t('burnoutDiagnostic.dimensions.meaningErosion.desc', 'Disconnection from purpose')}</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setStep(0)}>
              {t('burnoutDiagnostic.startAssessment', 'Start Assessment')}
            </Button>
            {history.length > 0 && (
              <Button variant="outline" onClick={() => setShowHistory(true)}>
                <History className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Results screen
  if (step === 9 && results) {
    const level = getBurnoutLevel(results.total_score, t);
    const LevelIcon = level.icon;
    const recommendations = getRecommendations(results.primary_type || 'balanced', results.total_score, t);

    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle>{t('burnoutDiagnostic.resultsTitle', 'Your Results')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overall score */}
          <div className="text-center p-6 bg-muted/30 rounded-lg">
            <LevelIcon className={`h-12 w-12 mx-auto mb-2 ${level.color}`} />
            <div className={`text-2xl font-bold ${level.color}`}>{level.label}</div>
            <div className="text-4xl font-bold text-foreground mt-1">{results.total_score}%</div>
            <p className="text-sm text-muted-foreground mt-2">{t('burnoutDiagnostic.overallRisk', 'Overall burnout risk')}</p>
            <p className="text-sm text-foreground mt-3 max-w-sm mx-auto">{level.desc}</p>
          </div>

          {/* Dimension breakdown */}
          <div className="space-y-4">
            {(['overload', 'under_recovery', 'meaning_erosion'] as const).map((key) => {
              const info = DIMENSION_I18N[key];
              const score = key === 'overload' ? results.overload_score : key === 'under_recovery' ? results.under_recovery_score : results.meaning_erosion_score;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{t(info.labelKey, info.fallbackLabel)}</span>
                    <span className="font-medium">{score}%</span>
                  </div>
                  <Progress value={score} className="h-2" />
                  <p className="text-xs text-muted-foreground">{t(info.descKey, info.fallbackDesc)}</p>
                </div>
              );
            })}
          </div>

          {/* Recommendations */}
          <div className="p-4 bg-primary/5 rounded-lg">
            <h4 className="font-medium mb-1">{t('burnoutDiagnostic.recommendedNextSteps', 'Recommended Next Steps')}</h4>
            <p className="text-xs text-muted-foreground mb-3">
              {results.primary_type && results.primary_type !== 'balanced' && DIMENSION_I18N[results.primary_type]
                ? t('burnoutDiagnostic.recommendationsBasedOn', 'Based mainly on your {{dimension}} score — that\'s where these will help most.', { dimension: t(DIMENSION_I18N[results.primary_type].labelKey, DIMENSION_I18N[results.primary_type].fallbackLabel).toLowerCase() })
                : t('burnoutDiagnostic.recommendationsBalanced', "Your three areas are fairly balanced, so these cover a bit of everything.")}
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <Button variant="outline" className="w-full gap-2" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            {t('burnoutDiagnostic.takeAgain', 'Take Again')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Question screen
  const currentQuestion = QUESTIONS[step];
  const currentAnswer = answers[currentQuestion?.id];

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{t('burnoutDiagnostic.questionProgress', 'Question {{current}} of {{total}}', { current: step + 1, total: QUESTIONS.length })}</CardTitle>
          <Badge variant="outline">
            {Math.round(((step + 1) / QUESTIONS.length) * 100)}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress bar */}
        <Progress
          value={((step + 1) / QUESTIONS.length) * 100}
          className="h-1"
          aria-label={t('burnoutDiagnostic.questionProgress', 'Question {{current}} of {{total}}', { current: step + 1, total: QUESTIONS.length })}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-lg font-medium mb-6">{t(`burnoutDiagnostic.questions.${currentQuestion.id}.text`, currentQuestion.text)}</p>

            <RadioGroup
              value={currentAnswer?.toString()}
              onValueChange={handleAnswer}
              className="space-y-3"
            >
              {RESPONSE_OPTIONS.map((option) => (
                <div
                  key={option.value}
                  className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                    currentAnswer?.toString() === option.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => handleAnswer(option.value)}
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label htmlFor={option.value} className="cursor-pointer flex-1">
                    {t(`burnoutDiagnostic.responseOptions.${RESPONSE_OPTION_KEYS[option.value]}`, option.label)}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-2 pt-4">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              {t('common:actions.back')}
            </Button>
          )}
          <Button
            className="flex-1"
            onClick={handleNext}
            disabled={currentAnswer === undefined || loading}
          >
            {loading ? t('burnoutDiagnostic.saving', 'Saving...') : step === QUESTIONS.length - 1 ? t('burnoutDiagnostic.seeResults', 'See Results') : t('common:actions.next')}
            {step < QUESTIONS.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
