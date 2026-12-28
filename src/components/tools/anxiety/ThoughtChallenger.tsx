import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Brain, ChevronRight, ChevronLeft, Plus, History } from 'lucide-react';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useEntryIdHighlight } from '@/hooks/useEntryIdHighlight';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { StuckIdeas } from '@/components/tools/StuckIdeas';

interface ThoughtChallenge {
  id: string;
  situation: string;
  automatic_thought: string;
  emotion: string;
  emotion_intensity: number | null;
  evidence_for: string | null;
  evidence_against: string | null;
  balanced_thought: string | null;
  new_emotion_intensity: number | null;
  created_at: string;
}

const STEP_IDS = ['situation', 'thought', 'emotion', 'evidence_for', 'evidence_against', 'balanced'] as const;
function getSteps(t: TFunction): { id: (typeof STEP_IDS)[number]; title: string; prompt: string }[] {
  const translated = t('thoughtChallenger.steps', { returnObjects: true }) as { title: string; prompt: string }[];
  return STEP_IDS.map((id, i) => ({ id, ...translated[i] }));
}

function getCommonEmotions(t: TFunction): string[] {
  return t('thoughtChallenger.commonEmotions', { returnObjects: true }) as string[];
}

export function ThoughtChallenger() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const STEPS = getSteps(t);
  const COMMON_EMOTIONS = getCommonEmotions(t);
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [history, setHistory] = useState<ThoughtChallenge[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const { entryId, register, tryHighlight } = useEntryIdHighlight();

  // Form state
  const [situation, setSituation] = useState('');
  const [automaticThought, setAutomaticThought] = useState('');
  const [emotion, setEmotion] = useState('');
  const [emotionIntensity, setEmotionIntensity] = useState([7]);
  const [evidenceFor, setEvidenceFor] = useState('');
  const [evidenceAgainst, setEvidenceAgainst] = useState('');
  const [balancedThought, setBalancedThought] = useState('');
  const [newEmotionIntensity, setNewEmotionIntensity] = useState([5]);

  const fetchHistory = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('thought_challenges')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) {
      setHistory(data);
    }
  };

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchHistory();
    }
  }, [user]);

  useEffect(() => {
    if (entryId && history.some((h) => h.id === entryId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- responds to a deep-link entryId once matching history has loaded; not derivable during render since history is async-fetched state
      setShowHistory(true);
    }
  }, [entryId, history]);

  useEffect(() => {
    if (showHistory) tryHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showHistory, history]);

  const saveChallenge = async () => {
    if (!user) return;

    const { error } = await supabase
      .from('thought_challenges')
      .insert({
        user_id: user.id,
        situation,
        automatic_thought: automaticThought,
        emotion,
        emotion_intensity: emotionIntensity[0],
        evidence_for: evidenceFor || null,
        evidence_against: evidenceAgainst || null,
        balanced_thought: balancedThought || null,
        new_emotion_intensity: newEmotionIntensity[0],
      });

    if (error) {
      toast({ title: t('thoughtChallenger.toastSaveFailedTitle'), variant: 'destructive' });
    } else {
      notifySaved(t('thoughtChallenger.saved'));
      resetForm();
      fetchHistory();
    }
  };

  const resetForm = () => {
    setIsActive(false);
    setStep(0);
    setSituation('');
    setAutomaticThought('');
    setEmotion('');
    setEmotionIntensity([7]);
    setEvidenceFor('');
    setEvidenceAgainst('');
    setBalancedThought('');
    setNewEmotionIntensity([5]);
  };

  const canProceed = () => {
    switch (step) {
      case 0: return situation.trim().length > 0;
      case 1: return automaticThought.trim().length > 0;
      case 2: return emotion.trim().length > 0;
      case 3: return true; // Evidence for is optional
      case 4: return true; // Evidence against is optional
      case 5: return true; // Balanced thought is optional but encouraged
      default: return false;
    }
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      saveChallenge();
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <Textarea
            placeholder={say('e.g., I was about to give a presentation at work...')}
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            className="min-h-[100px]"
          />
        );
      case 1:
        return (
          <Textarea
            placeholder={say("e.g., I'm going to embarrass myself and everyone will think I'm incompetent...")}
            value={automaticThought}
            onChange={(e) => setAutomaticThought(e.target.value)}
            className="min-h-[100px]"
          />
        );
      case 2:
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {COMMON_EMOTIONS.map((e) => (
                <Badge
                  key={e}
                  variant={emotion === e ? 'default' : 'outline'}
                  className="cursor-pointer"
                  aria-pressed={emotion === e}
                  onClick={() => setEmotion(e)}
                >
                  {e}
                </Badge>
              ))}
            </div>
            <Input
              placeholder={t('thoughtChallenger.emotionPlaceholder')}
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
            />
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('thoughtChallenger.intensityLabel')}</span>
                <span className="font-medium">{emotionIntensity[0]}/10</span>
              </div>
              <Slider
                value={emotionIntensity}
                onValueChange={setEmotionIntensity}
                min={1}
                max={10}
                step={1}
                aria-label={t('thoughtChallenger.intensityLabel')}
              />
            </div>
          </div>
        );
      case 3:
        return (
          <Textarea
            placeholder={t('thoughtChallenger.evidenceForPlaceholder')}
            value={evidenceFor}
            onChange={(e) => setEvidenceFor(e.target.value)}
            className="min-h-[100px]"
          />
        );
      case 4:
        return (
          <div className="space-y-3">
            <Textarea
              placeholder={t('thoughtChallenger.evidenceAgainstPlaceholder')}
              value={evidenceAgainst}
              onChange={(e) => setEvidenceAgainst(e.target.value)}
              className="min-h-[100px]"
            />
            <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
              <p className="font-medium mb-1">{t('thoughtChallenger.guidingQuestions')}</p>
              <ul className="list-disc list-inside space-y-1">
                {(t('thoughtChallenger.guidingQuestionsList', { returnObjects: true }) as string[]).map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <Textarea
              placeholder={say("e.g., Even if I stumble, most people will be supportive. I've prepared well and know my material...")}
              value={balancedThought}
              onChange={(e) => setBalancedThought(e.target.value)}
              className="min-h-[100px]"
            />
            <StuckIdeas
              answer={balancedThought}
              question="What is a more balanced way to see it?"
              about={`${situation} ${automaticThought}`}
              example={say("e.g., Even if I stumble, most people will be supportive. I've prepared well and know my material...").replace(/^e\.g\.,?\s*/i, '').replace(/\.{3}$/, '.')}
              onUse={setBalancedThought}
            />
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('thoughtChallenger.feelNowLabel')}</span>
                <span className="font-medium">{newEmotionIntensity[0]}/10</span>
              </div>
              <Slider
                value={newEmotionIntensity}
                onValueChange={setNewEmotionIntensity}
                min={1}
                max={10}
                step={1}
                aria-label={t('thoughtChallenger.feelNowLabel')}
              />
              {emotionIntensity[0] > newEmotionIntensity[0] && (
                <p className="text-sm text-emerald-600">
                  {t('thoughtChallenger.reducedIntensity', { points: emotionIntensity[0] - newEmotionIntensity[0] })}
                </p>
              )}
            </div>
            {situation.trim() && automaticThought.trim() && (
              <div className="flex justify-center">
                <SaveAsMomentButton
                  text={`${say('{{situation}} — thought: "{{thought}}"', { situation: situation.trim(), thought: automaticThought.trim() })}${balancedThought.trim() ? say(' — reframed: "{{balancedThought}}"', { balancedThought: balancedThought.trim() }) : ''}`}
                />
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  if (showHistory) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              {say('Previous Challenges')}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)}>
              {say('Done')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {say('No previous challenges yet.')}
            </p>
          ) : (
            <div className="space-y-4">
              {history.map((challenge) => (
                <div key={challenge.id} ref={register(challenge.id)} className="p-4 rounded-lg border bg-card space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {new Date(challenge.created_at).toLocaleDateString(dateLanguage())}
                  </p>
                  <p className="font-medium">{say('Situation: {{situation}}', { situation: challenge.situation })}</p>
                  <p className="text-sm"><span className="text-muted-foreground">{t('thoughtChallenger.thoughtLabel')}</span> {challenge.automatic_thought}</p>
                  {challenge.balanced_thought && (
                    <p className="text-sm text-emerald-600">
                      <span className="text-muted-foreground">{t('thoughtChallenger.balancedLabel')}</span> {challenge.balanced_thought}
                    </p>
                  )}
                  {challenge.emotion_intensity && challenge.new_emotion_intensity && (
                    <Badge variant="outline" className="text-xs">
                      {say('{{emotion_intensity}} → {{new_emotion_intensity}} intensity', { emotion_intensity: challenge.emotion_intensity, new_emotion_intensity: challenge.new_emotion_intensity })}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!isActive) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            {t('thoughtChallenger.title')}
          </CardTitle>
          <CardDescription>
            {t('thoughtChallenger.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ToolHowToCard foldSummary howTo={{
            summary: t('thoughtChallenger.howToSummary'),
            steps: t('thoughtChallenger.howToSteps', { returnObjects: true }) as string[],
          }} />

          <div className="flex gap-2">
            <Button className="flex-1 gap-2" onClick={() => setIsActive(true)}>
              <Plus className="h-4 w-4" />
              {say('New Challenge')}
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

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{STEPS[step].title}</CardTitle>
          <Badge variant="outline">{say('{{step}} of {{number}}', { step: step + 1, number: STEPS.length })}</Badge>
        </div>
        <CardDescription>{STEPS[step].prompt}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress bar */}
        <div className="flex gap-1">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <SoftTransition key={step}>
            {renderStepContent()}
          </SoftTransition>
        </AnimatePresence>

        <div className="flex gap-2 pt-2">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              <ChevronLeft className="h-4 w-4 mr-1" />
              {t('thoughtChallenger.back')}
            </Button>
          )}
          <Button
            className="flex-1"
            onClick={handleNext}
            disabled={!canProceed()}
          >
            {step === STEPS.length - 1 ? t('thoughtChallenger.saveComplete') : t('thoughtChallenger.next')}
            {step < STEPS.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
          </Button>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground"
            >
              {t('thoughtChallenger.startOver', 'Start over')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('thoughtChallenger.cancelConfirmTitle')}</AlertDialogTitle>
              <AlertDialogDescription>{t('thoughtChallenger.cancelConfirmDescription')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('thoughtChallenger.cancelConfirmKeepGoing')}</AlertDialogCancel>
              <AlertDialogAction onClick={resetForm}>{t('thoughtChallenger.cancelConfirmDiscard')}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
