import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Timer, Play, Pause, StopCircle, RotateCcw } from 'lucide-react';
import { CompletionCheck } from '@/components/CompletionCheck';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';
import { useSay } from '@/i18n/plain';

const DEFAULT_DURATION = 10 * 60; // 10 minutes in seconds

export function RuminationTimer() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isRunning, setIsRunning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(DEFAULT_DURATION);
  const [worryTopic, setWorryTopic] = useState('');
  const [showReflection, setShowReflection] = useState(false);
  const [reflection, setReflection] = useState('');

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (timeRemaining === 0 && isRunning) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fires once when the countdown hits zero, paired with a real side effect (toast notification) below
      setIsRunning(false);
      setShowReflection(true);
      // Play a gentle sound or notification
      toast({
        title: t('ruminationTimer.timesUp'),
        description: t('ruminationTimer.timesUpDesc')
      });
    }

    return () => clearInterval(interval);
  }, [isRunning, timeRemaining]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((DEFAULT_DURATION - timeRemaining) / DEFAULT_DURATION) * 100;

  const handleStart = () => {
    if (!worryTopic.trim()) {
      toast({
        variant: "destructive",
        title: t('ruminationTimer.addTopic'),
        description: t('ruminationTimer.addTopicDesc')
      });
      return;
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(!isRunning);
  };

  const handleStop = () => {
    setIsRunning(false);
    setShowReflection(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeRemaining(DEFAULT_DURATION);
    setWorryTopic('');
    setShowReflection(false);
    setReflection('');
  };

  // Save session
  const saveSession = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Must be logged in');

      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'rumination_timer',
        entryData: {
          topic: worryTopic,
          duration_used: DEFAULT_DURATION - timeRemaining,
          reflection
        },
        completedAt: new Date().toISOString(),
      });

      if (error) throw error;
      const text = `Worry time: ${worryTopic.trim()}${reflection.trim() ? ` — ${reflection.trim()}` : ''}`;
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text, source_type: 'tool_entry' }));
    },
    onSuccess: () => {
      notifySaved(t('ruminationTimer.sessionSaved'));
      handleReset();
    },
    onError: () => notifySaveFailed(),
  });

  if (showReflection) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CompletionCheck size={20} className="text-green-500" />
            {say('Worry Time Complete')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-sm text-muted-foreground">{t('ruminationTimer.youThoughtAbout')}</p>
            <p className="text-sm font-medium">{worryTopic}</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              {say('Quick reflection (optional)')}
            </label>
            <Textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder={t('ruminationTimer.insightPlaceholder')}
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={() => saveSession.mutate()}
              disabled={saveSession.isPending}
            >
              {say('Save & Close')}
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              aria-label={say('Discard without saving')}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex justify-center">
            <SaveAsMomentButton text={`${say('Worry time: {{worry}}', { worry: worryTopic.trim() })}${reflection.trim() ? ` — ${reflection.trim()}` : ''}`} />
          </div>
          <ToolkitMomentSuggestionLink toolType="rumination_timer" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Timer className="w-5 h-5" />
          {say('Rumination Timer')}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {say('Give yourself permission to worry - but only for 10 minutes.')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard howTo={{
          summary: t('ruminationTimer.howToSummary'),
          steps: t('ruminationTimer.howToSteps', { returnObjects: true }) as string[],
        }} />
        {/* Timer display */}
        <div className="text-center py-6">
          <motion.div
            key={timeRemaining}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            className="text-5xl font-mono font-bold mb-4"
          >
            {formatTime(timeRemaining)}
          </motion.div>
          <Progress value={progress} className="h-2" aria-label={say('Time used')} />
        </div>

        {/* Worry topic input */}
        {!isRunning && timeRemaining === DEFAULT_DURATION && (
          <div>
            <label className="text-sm font-medium mb-2 block">
              {say('What will you focus on?')}
            </label>
            <Textarea
              value={worryTopic}
              onChange={(e) => setWorryTopic(e.target.value)}
              placeholder={t('ruminationTimer.thoughtPlaceholder')}
              rows={2}
            />
          </div>
        )}

        {/* Currently worrying about */}
        {(isRunning || timeRemaining < DEFAULT_DURATION) && worryTopic && (
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground">{t('ruminationTimer.focusingOn')}</p>
            <p className="text-sm">{worryTopic}</p>
          </div>
        )}

        {/* Controls */}
        <div className="flex justify-center gap-2">
          {!isRunning && timeRemaining === DEFAULT_DURATION ? (
            <Button onClick={handleStart} className="w-full">
              <Play className="w-4 h-4 mr-2" />
              {say('Start Worry Time')}
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                size="icon"
                onClick={handlePause}
              >
                {isRunning ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleStop}
              >
                <StopCircle className="w-4 h-4 mr-2" />
                {say('End Early')}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleReset}
                aria-label={say('Reset timer')}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>

        {isRunning && (
          <p className="text-xs text-center text-muted-foreground">
            {say("Let yourself fully engage with this worry. When the timer ends, you'll move on.")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
