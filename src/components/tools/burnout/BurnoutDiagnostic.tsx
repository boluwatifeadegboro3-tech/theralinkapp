import { useState, useEffect } from 'react';
import { Battery, BatteryLow, BatteryWarning, ChevronRight, RotateCcw, TrendingDown, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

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
  { id: 'q4', category: 'recovery', text: '\'I don\'t have enough time for rest or hobbies.' },
  { id: 'q5', category: 'recovery', text: 'Even after sleeping, I still feel tired.' },
  { id: 'q6', category: 'recovery', text: '\'I can\'t remember the last time I felt truly relaxed.' },
  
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

export function BurnoutDiagnostic() {
  const { user } = useAuth();
  const [step, setStep] = useState(-1); // -1 = intro, 0-8 = questions, 9 = results
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Assessment | null>(null);
  const [history, setHistory] = useState<Assessment[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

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
        recommendations: getRecommendations(scores.primary_type, scores.total_score),
      })
      .select()
      .single();

    if (error) {
      toast.error('Failed to save assessment');
    } else {
      setResults(data);
      setStep(9);
      fetchHistory();
    }
    setLoading(false);
  };

  const getRecommendations = (type: string, totalScore: number) => {
    const recs = [];
    
    if (type === 'overload') {
      recs.push('Audit your commitments and identify 1-2 things to delegate or drop');
      recs.push('Set hard boundaries on work hours this week');
      recs.push('Practice saying "not right now" to new requests');
    } else if (type === 'under_recovery') {
      recs.push('Schedule 2 "recovery blocks" of at least 30 minutes this week');
      recs.push('Improve sleep hygiene: same bedtime, no screens 1hr before');
      recs.push('\'Add one enjoyable activity that isn\'t productive');
    } else if (type === 'meaning_erosion') {
      recs.push('Reconnect with your original motivation.journal about why you started');
      recs.push('Find one small way to add creativity or autonomy to your routine');
      recs.push('Schedule time with people who energize you');
    }

    if (totalScore > 70) {
      recs.push('Consider speaking with a mental health professional');
      recs.push('\'This is a signal to make significant changes.don\'t push through alone');
    }

    return recs;
  };

  const getBurnoutLevel = (score: number) => {
    if (score < 25) return { label: 'Low Risk', color: 'text-emerald-600', icon: Battery };
    if (score < 50) return { label: 'Moderate Risk', color: 'text-amber-600', icon: BatteryWarning };
    if (score < 75) return { label: 'High Risk', color: 'text-orange-600', icon: BatteryLow };
    return { label: 'Critical', color: 'text-rose-600', icon: TrendingDown };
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
              Assessment History
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)}>
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No previous assessments.
            </p>
          ) : (
            <div className="space-y-4">
              {history.map((assessment) => {
                const level = getBurnoutLevel(assessment.total_score);
                return (
                  <div key={assessment.id} className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">
                        {new Date(assessment.created_at).toLocaleDateString()}
                      </span>
                      <Badge variant="outline" className={level.color}>
                        {level.label} ({assessment.total_score}%)
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center p-2 bg-muted/50 rounded">
                        <div className="font-medium">{assessment.overload_score}%</div>
                        <div className="text-muted-foreground">Overload</div>
                      </div>
                      <div className="text-center p-2 bg-muted/50 rounded">
                        <div className="font-medium">{assessment.under_recovery_score}%</div>
                        <div className="text-muted-foreground">Under-recovery</div>
                      </div>
                      <div className="text-center p-2 bg-muted/50 rounded">
                        <div className="font-medium">{assessment.meaning_erosion_score}%</div>
                        <div className="text-muted-foreground">Meaning</div>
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
            Burnout Diagnostic
          </CardTitle>
          <CardDescription>
            A 2-3 minute assessment to understand your current burnout risk.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-lg text-sm">
            <p className="font-medium mb-2">This assessment evaluates three burnout dimensions:</p>
            <ul className="space-y-1 text-muted-foreground">
              <li><strong>Overload:</strong> Too much demand, too little capacity</li>
              <li><strong>Under-recovery:</strong> Insufficient rest and restoration</li>
              <li><strong>Meaning erosion:</strong> Disconnection from purpose</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setStep(0)}>
              Start Assessment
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
    const level = getBurnoutLevel(results.total_score);
    const LevelIcon = level.icon;
    const recommendations = getRecommendations(results.primary_type || 'balanced', results.total_score);

    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle>Your Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overall score */}
          <div className="text-center p-6 bg-muted/30 rounded-lg">
            <LevelIcon className={`h-12 w-12 mx-auto mb-2 ${level.color}`} />
            <div className={`text-2xl font-bold ${level.color}`}>{level.label}</div>
            <div className="text-4xl font-bold text-foreground mt-1">{results.total_score}%</div>
            <p className="text-sm text-muted-foreground mt-2">Overall burnout risk</p>
          </div>

          {/* Dimension breakdown */}
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>Overload</span>
                <span className="font-medium">{results.overload_score}%</span>
              </div>
              <Progress value={results.overload_score} className="h-2" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>Under-recovery</span>
                <span className="font-medium">{results.under_recovery_score}%</span>
              </div>
              <Progress value={results.under_recovery_score} className="h-2" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>Meaning erosion</span>
                <span className="font-medium">{results.meaning_erosion_score}%</span>
              </div>
              <Progress value={results.meaning_erosion_score} className="h-2" />
            </div>
          </div>

          {/* Recommendations */}
          <div className="p-4 bg-primary/5 rounded-lg">
            <h4 className="font-medium mb-2">Recommended Next Steps</h4>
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
            Take Again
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
          <CardTitle className="text-lg">Question {step + 1} of {QUESTIONS.length}</CardTitle>
          <Badge variant="outline">
            {Math.round(((step + 1) / QUESTIONS.length) * 100)}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress bar */}
        <Progress value={((step + 1) / QUESTIONS.length) * 100} className="h-1" />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-lg font-medium mb-6">{currentQuestion.text}</p>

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
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-2 pt-4">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button
            className="flex-1"
            onClick={handleNext}
            disabled={currentAnswer === undefined || loading}
          >
            {loading ? 'Saving...' : step === QUESTIONS.length - 1 ? 'See Results' : 'Next'}
            {step < QUESTIONS.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
