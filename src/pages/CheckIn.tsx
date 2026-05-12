import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle2, Sparkles, Clock, ArrowLeft,
  ArrowRight, MessageCircle, ChevronLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PostCheckinSuggestion, SleepQualitySelector, EnergyLevelSelector } from '@/components/checkin';
import { ConsistencyNudge } from '@/components/dashboard';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import { useTranslation } from 'react-i18next';
import { JournalPrompts } from '@/components/journal/JournalPrompts';
import { useTheraMoment } from '@/components/feedback/TheraMoment';
import { calculateStreak } from '@/lib/streakUtils';
import {
  CloudRain, Battery, Wind, Waves, Heart, Frown,
  Sun, Users, BrainCircuit, Zap, Droplets, Circle,
} from 'lucide-react';

const CRISIS_KEYWORDS = ['self-harm', 'suicide', 'kill myself', 'end it', "can't go on", 'want to die', 'hurt myself'];

const TRAUMA_TAGS = ['triggered', 'flashback', 'dissociated'];

const STEPS = ['mood', 'stress', 'sleep', 'energy', 'tags', 'ground', 'reflect'] as const;
type Step = typeof STEPS[number];

const getTimeUntilNextCheckIn = (): string => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const diffMs = tomorrow.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return diffHours > 0 ? `${diffHours}h ${diffMins}m` : `${diffMins} minutes`;
};

const MOODS = [
  { emoji: '😔', label: 'Very low', value: 2 },
  { emoji: '😕', label: 'Low', value: 4 },
  { emoji: '😐', label: 'Neutral', value: 5 },
  { emoji: '🙂', label: 'Good', value: 7 },
  { emoji: '😊', label: 'Great', value: 9 },
];

const STRESS_LEVELS = [
  { emoji: '😌', label: 'Very calm', value: 2 },
  { emoji: '😊', label: 'Calm', value: 4 },
  { emoji: '😐', label: 'Neutral', value: 5 },
  { emoji: '😟', label: 'Stressed', value: 7 },
  { emoji: '😰', label: 'Very stressed', value: 9 },
];

const FEELING_OPTIONS = [
  { id: 'anxious', icon: Wind, label: 'Anxious' },
  { id: 'tired', icon: Battery, label: 'Tired' },
  { id: 'hopeful', icon: Sparkles, label: 'Hopeful' },
  { id: 'overwhelmed', icon: Waves, label: 'Overwhelmed' },
  { id: 'grateful', icon: Heart, label: 'Grateful' },
  { id: 'frustrated', icon: Frown, label: 'Frustrated' },
  { id: 'calm', icon: Sun, label: 'Calm' },
  { id: 'lonely', icon: Users, label: 'Lonely' },
  { id: 'sad', icon: CloudRain, label: 'Sad' },
  { id: 'focused', icon: BrainCircuit, label: 'Focused' },
  { id: 'triggered', icon: Zap, label: 'Triggered' },
  { id: 'flashback', icon: Droplets, label: 'Flashback' },
  { id: 'dissociated', icon: Circle, label: 'Dissociated' },
];

// Thera's conversational questions
const getTheraPrompt = (step: Step, mood?: number, isTrauma?: boolean): string => {
  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  if (step === 'mood') {
    const greetings: Record<string, string> = {
      morning: 'Good morning 🌤️ How are you feeling today?',
      afternoon: 'Hey there 👋 How\'s your mood right now?',
      evening: 'Evening 🌙 How has your day been, emotionally?',
    };
    return greetings[timeOfDay];
  }

  if (step === 'stress') {
    if (mood !== undefined && mood <= 4) return 'Got it. How\'s your stress level been today?';
    if (mood !== undefined && mood >= 8) return 'Glad to hear it 😊 And stress-wise — how are you holding up?';
    return 'Thanks for sharing. And how stressed are you feeling?';
  }

  if (step === 'sleep') {
    return 'How well did you sleep last night?';
  }

  if (step === 'energy') {
    return 'And your energy right now — where is it?';
  }

  if (step === 'tags') {
    return 'Anything else you\'d like to name? Pick what resonates.';
  }

  if (step === 'ground') {
    return 'Let\'s take a gentle moment before we continue. 🌿';
  }

  // reflect
  if (isTrauma) {
    return 'You\'re safe here. You don\'t have to explain anything. Would you like to write a little, or just let yourself breathe?';
  }
  const dayOfWeek = new Date().getDay();
  const dayPrompts = [
    'How are you wrapping up your week?',
    'What\'s on your mind as the week begins?',
    'Anything from today you\'d like to put into words?',
    'What\'s been most present for you today?',
    'How are you feeling heading into the weekend?',
    'What do you want to take with you from this week?',
    'How are you spending your weekend so far?',
  ];
  return dayPrompts[dayOfWeek];
};

// Animation variants
const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40 }),
};

export default function CheckIn() {
  usePageMeta(PAGE_META.checkIn);
  const { t } = useTranslation(['dashboard', 'common']);

  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [mood, setMood] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [feelingTags, setFeelingTags] = useState<string[]>([]);
  const [sleep, setSleep] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [reflection, setReflection] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [weeklyCheckInCount, setWeeklyCheckInCount] = useState(0);
  const [alreadyCheckedIn, setAlreadyCheckedIn] = useState(false);
  const [checkingTodayStatus, setCheckingTodayStatus] = useState(true);
  const [isFirstCheckIn, setIsFirstCheckIn] = useState(false);
  const [aiReflection, setAiReflection] = useState<string | null>(null);
  const [aiReflectionLoading, setAiReflectionLoading] = useState(false);
  const [groundingComplete, setGroundingComplete] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { track } = useAnalytics();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();
  const { trigger: triggerThera } = useTheraMoment();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentStep = STEPS[stepIndex];
  const isTraumaMode = feelingTags.some(t => TRAUMA_TAGS.includes(t));

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    supabase
      .from('check_ins').select('id').eq('user_id', user.id)
      .gte('created_at', today.toISOString()).limit(1)
      .then(({ data }) => {
        if (data && data.length > 0) setAlreadyCheckedIn(true);
        setCheckingTodayStatus(false);
      });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    Promise.all([
      supabase.from('check_ins').select('id, created_at').eq('user_id', user.id).gte('created_at', sevenDaysAgo.toISOString()),
      supabase.from('check_ins').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    ]).then(([weekly, total]) => {
      if (weekly.data) {
        const uniqueDays = new Set(weekly.data.map((c) => new Date(c.created_at).toDateString()));
        setWeeklyCheckInCount(uniqueDays.size);
      }
      setIsFirstCheckIn((total.count ?? 0) === 0);
    });
  }, [user]);

  // Auto-focus textarea when reflect step appears
  useEffect(() => {
    if (currentStep === 'reflect') {
      setTimeout(() => textareaRef.current?.focus(), 400);
    }
  }, [currentStep]);

  const goTo = (idx: number) => {
    setDirection(idx > stepIndex ? 1 : -1);
    setStepIndex(idx);
  };

  const next = () => {
    // Skip the 'ground' step if no trauma tags selected
    const nextIndex = stepIndex + 1;
    if (STEPS[nextIndex] === 'ground' && !isTraumaMode) {
      goTo(nextIndex + 1);
    } else {
      goTo(Math.min(nextIndex, STEPS.length - 1));
    }
  };
  const back = () => {
    const prevIndex = stepIndex - 1;
    if (prevIndex >= 0 && STEPS[prevIndex] === 'ground' && !isTraumaMode) {
      goTo(Math.max(prevIndex - 1, 0));
    } else {
      goTo(Math.max(prevIndex, 0));
    }
  };

  const handleMoodSelect = (value: number) => {
    setMood(value);
    setTimeout(() => { setDirection(1); setStepIndex(1); }, 300);
  };

  const handleStressSelect = (value: number) => {
    setStress(value);
    setTimeout(() => { setDirection(1); setStepIndex(STEPS.indexOf('sleep')); }, 300);
  };

  const handleSleepSelect = (value: number) => {
    setSleep(value);
    setTimeout(() => { setDirection(1); setStepIndex(STEPS.indexOf('energy')); }, 300);
  };

  const handleEnergySelect = (value: number) => {
    setEnergy(value);
    setTimeout(() => { setDirection(1); setStepIndex(STEPS.indexOf('tags')); }, 300);
  };

  const skipSleep = () => { setSleep(null); goTo(STEPS.indexOf('energy')); };
  const skipEnergy = () => { setEnergy(null); goTo(STEPS.indexOf('tags')); };

  const handleSubmit = async () => {
    if (!user || mood === null || stress === null) return;
    setLoading(true);

    const lowerReflection = reflection.toLowerCase();
    const hasCrisisKeywords = CRISIS_KEYWORDS.some((kw) => lowerReflection.includes(kw));
    const hasLowMood = mood <= 3;
    const hasHighStress = stress >= 8;

    try {
      const sanitizedReflection = reflection.trim().slice(0, 200) || null;
      const { data: checkIn, error: checkInError } = await supabase
        .from('check_ins')
        .insert({
          user_id: user.id,
          mood_int: Math.min(10, Math.max(1, Math.round(mood))),
          stress_int: Math.min(10, Math.max(1, Math.round(stress))),
          sleep_quality_int: sleep,
          energy_level_int: energy,
          reflection_text: sanitizedReflection,
          feeling_tags: feelingTags.slice(0, 10),
        } as any)
        .select().single();

      if (checkInError) throw checkInError;

      if (isFirstCheckIn) track({ eventName: 'first_checkin_completed' });

      const { data: allCheckIns } = await supabase
        .from('check_ins').select('created_at').eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const hour = new Date().getHours();
      await checkAndUnlockAchievements({
        checkinCount: (allCheckIns?.length || 0),
        checkinStreak: calculateStreak(allCheckIns || []),
        morningCheckin: hour < 8,
        eveningCheckin: hour >= 22,
      });

      const hasTraumaTags = feelingTags.some(t => ['trauma', 'triggered', 'flashback', 'numb', 'dissociated'].includes(t));
      if (hasTraumaTags) triggerThera('trauma_checkin');
      else if (isFirstCheckIn) triggerThera('first_checkin');
      else if (hasCrisisKeywords || hasLowMood) triggerThera('low_mood_checkin');
      else if (hasHighStress) triggerThera('high_stress_checkin');
      else triggerThera('good_checkin');

      // Fire AI reflection in background (non-blocking)
      if (!hasCrisisKeywords) {
        setAiReflectionLoading(true);
        const { data: { session: authSession } } = await supabase.auth.getSession();
        if (authSession) {
          const { data: allCI } = await supabase.from('check_ins').select('created_at').eq('user_id', user.id);
          const streak = calculateStreak(allCI || []);
          fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/post-checkin-reflection`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authSession.access_token}`,
            },
            body: JSON.stringify({
              mood: Math.min(10, Math.max(1, Math.round(mood))),
              stress: Math.min(10, Math.max(1, Math.round(stress))),
              feelingTags,
              reflection: sanitizedReflection,
              streak,
              nickname: null,
            }),
          })
            .then(r => r.json())
            .then(d => { if (d.message) setAiReflection(d.message); })
            .catch(() => {})
            .finally(() => setAiReflectionLoading(false));
        }
      }

      if (hasCrisisKeywords) {
        const reason = [];
        if (hasLowMood) reason.push(`Low mood: ${mood}/10`);
        if (hasHighStress) reason.push(`High stress: ${stress}/10`);
        reason.push('Crisis keywords detected in reflection');
        await supabase.from('risk_flags').insert({ user_id: user.id, checkin_id: checkIn.id, reason: reason.join('; ') });
        setShowCrisisModal(true);
      } else if (hasLowMood || hasHighStress) {
        setShowSupportModal(true);
        setCompleted(true);
      } else {
        setCompleted(true);
      }
    } catch (error: any) {
      toast({ title: 'Something went wrong', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // ── Loading / already checked in / completed screens ─────────────────────

  if (authLoading || checkingTodayStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (alreadyCheckedIn && !completed) {
    return (
      <ConversationalShell onBack={() => navigate('/dashboard')}>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Clock className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">You've already checked in today</h2>
          <p className="text-muted-foreground text-sm">Next check-in available in <span className="text-primary font-medium">{getTimeUntilNextCheckIn()}</span></p>
          {weeklyCheckInCount > 0 && <ConsistencyNudge checkInCount={weeklyCheckInCount} />}
          <div className="flex flex-col gap-3 pt-2">
            <Button variant="hero" className="w-full" asChild>
              <Link to="/tracks">Explore tracks <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>
          </div>
        </div>
      </ConversationalShell>
    );
  }

  if (completed && !showSupportModal) {
    const needsSuggestions = isTraumaMode || (mood ?? 5) <= 5 || (stress ?? 5) >= 6;
    return (
      <ConversationalShell onBack={() => navigate('/dashboard')}>
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 14, stiffness: 260 }}
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${isTraumaMode ? 'bg-secondary/20' : 'bg-primary/10'}`}
          >
            <CheckCircle2 className={`h-8 w-8 ${isTraumaMode ? 'text-secondary' : 'text-primary'}`} />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            {isTraumaMode ? (
              <>
                <h2 className="text-xl font-bold text-foreground">That took courage. Well done. 💙</h2>
                <p className="text-sm text-muted-foreground mt-1">You checked in while carrying something heavy. That matters.</p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-foreground">Check-in complete ✨</h2>
                <p className="text-sm text-muted-foreground mt-1">Thanks for showing up for yourself today.</p>
              </>
            )}
          </motion.div>

          {/* AI personalized reflection from Thera */}
          {(aiReflection || aiReflectionLoading) && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-start gap-3 text-left p-4 rounded-2xl bg-primary/5 border border-primary/15"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              </div>
              {aiReflectionLoading && !aiReflection ? (
                <div className="flex items-center gap-2 py-1">
                  <span className="text-sm text-muted-foreground italic">Thera is reflecting…</span>
                  <span className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </span>
                </div>
              ) : (
                <p className="text-sm text-foreground leading-relaxed">{aiReflection}</p>
              )}
            </motion.div>
          )}

          {weeklyCheckInCount > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
              <ConsistencyNudge checkInCount={weeklyCheckInCount + 1} />
            </motion.div>
          )}
          {needsSuggestions ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="text-left">
              <PostCheckinSuggestion mood={mood ?? 5} stress={stress ?? 5} feelingTags={feelingTags} onDismiss={() => navigate('/dashboard')} />
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="flex flex-col gap-3">
              {isTraumaMode && (
                <>
                  <Button variant="hero" className="w-full" asChild>
                    <Link to="/tracks">Trauma & Grounding track <ArrowRight className="h-4 w-4 ml-1" /></Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/support-chat"><MessageCircle className="h-4 w-4 mr-1.5" />Talk to Thera — no pressure, just support</Link>
                  </Button>
                </>
              )}
              <Button variant={isTraumaMode ? 'ghost' : 'hero'} className="w-full" asChild>
                <Link to="/tracks">Explore tracks <ArrowRight className="h-4 w-4 ml-1" /></Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/dashboard">Back to dashboard</Link>
              </Button>
            </motion.div>
          )}
        </div>
      </ConversationalShell>
    );
  }

  // ── Main conversational flow ──────────────────────────────────────────────

  const progressPct = ((stepIndex) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col pb-24 md:pb-8">
      {/* Header */}
      <div className="container max-w-lg mx-auto px-4 pt-6 flex items-center justify-between">
        <button
          onClick={stepIndex > 0 ? back : () => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          {stepIndex > 0 ? 'Back' : 'Dashboard'}
        </button>
        <Link to="/dashboard" className="flex items-center gap-1.5">
          <TheralinkLogo size="sm" />
          <span className="text-sm font-semibold text-foreground">THERALINK</span>
        </Link>
        <div className="w-16" />
      </div>

      {/* Progress bar */}
      <div className="container max-w-lg mx-auto px-4 mt-4">
        <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1.5 text-right">
          {stepIndex + 1} of {STEPS.length}
        </p>
      </div>

      {/* Thera avatar + question bubble */}
      <div className="container max-w-lg mx-auto px-4 mt-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep + '-prompt'}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="flex items-start gap-3 mb-6"
          >
            {/* Thera avatar */}
            <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
            </div>
            {/* Speech bubble */}
            <div className="relative bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-xs">
              <p className="text-base font-medium text-foreground leading-snug">
                {getTheraPrompt(currentStep, mood ?? undefined, isTraumaMode)}
              </p>
              {/* Tail */}
              <div className="absolute -left-1.5 top-3 w-3 h-3 bg-card border-l border-t border-border rotate-[-45deg]" />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Step content */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {currentStep === 'mood' && (
              <MoodStep selected={mood} onSelect={handleMoodSelect} />
            )}
            {currentStep === 'stress' && (
              <StressStep selected={stress} onSelect={handleStressSelect} />
            )}
            {currentStep === 'sleep' && (
              <div className="space-y-3">
                <SleepQualitySelector value={sleep} onChange={handleSleepSelect} />
                <button type="button" onClick={skipSleep} className="block mx-auto text-xs text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline">
                  Skip — I'd rather not say
                </button>
              </div>
            )}
            {currentStep === 'energy' && (
              <div className="space-y-3">
                <EnergyLevelSelector value={energy} onChange={handleEnergySelect} />
                <button type="button" onClick={skipEnergy} className="block mx-auto text-xs text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline">
                  Skip — I'd rather not say
                </button>
              </div>
            )}
            {currentStep === 'tags' && (
              <TagsStep selected={feelingTags} onChange={setFeelingTags} onNext={next} />
            )}
            {currentStep === 'ground' && (
              <GroundingStep onNext={next} />
            )}
            {currentStep === 'reflect' && (
              <ReflectStep
                mood={mood ?? 5}
                reflection={reflection}
                onChange={setReflection}
                onSubmit={handleSubmit}
                loading={loading}
                textareaRef={textareaRef}
                isTraumaMode={isTraumaMode}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Modals ── */}
      <Dialog open={showSupportModal} onOpenChange={setShowSupportModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              {t('dashboard:supportModal.title')}
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground">
              {t('dashboard:supportModal.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Button variant="hero" className="w-full justify-start h-auto py-3 px-4 gap-3" asChild>
              <Link to="/support-chat">
                <MessageCircle className="h-5 w-5 shrink-0" />
                <div className="text-left">
                  <div className="font-semibold">{t('dashboard:supportModal.talkToThera')}</div>
                  <div className="text-xs opacity-80 font-normal">{t('dashboard:supportModal.talkToTheraDesc')}</div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-auto py-3 px-4" asChild>
              <Link to="/tracks">
                <div className="text-left">
                  <div className="font-semibold">{t('dashboard:supportModal.exploreTracks')}</div>
                  <div className="text-xs text-muted-foreground font-normal">{t('dashboard:supportModal.exploreTracksDesc')}</div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-auto py-3 px-4" asChild>
              <Link to="/get-help">
                <div className="text-left">
                  <div className="font-semibold">{t('dashboard:supportModal.talkToSomeone')}</div>
                  <div className="text-xs text-muted-foreground font-normal">{t('dashboard:supportModal.talkToSomeoneDesc')}</div>
                </div>
              </Link>
            </Button>
            <Button variant="ghost" className="w-full" asChild>
              <Link to="/dashboard">{t('dashboard:supportModal.continueDashboard')}</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCrisisModal} onOpenChange={(open) => {
        if (!open) navigate('/get-help');
        setShowCrisisModal(open);
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              {t('dashboard:crisisModal.title')}
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground space-y-4">
              <p>{t('dashboard:crisisModal.description')}</p>
              <p>{t('dashboard:crisisModal.recommendation')}</p>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Link to="/get-help" className="block">
              <Button variant="destructive" className="w-full">{t('dashboard:crisisModal.crisisResources')}</Button>
            </Link>
            <Button variant="outline" className="w-full" onClick={() => { setShowCrisisModal(false); navigate('/get-help'); }}>
              {t('dashboard:crisisModal.close')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AchievementUnlockModal achievement={newlyUnlocked} onClose={dismissNewlyUnlocked} />
    </div>
  );
}

// ── Shell wrapper ─────────────────────────────────────────────────────────────

function ConversationalShell({ children, onBack }: { children: React.ReactNode; onBack: () => void }) {
  return (
    <div className="min-h-screen bg-background flex flex-col pb-24 md:pb-8">
      <div className="container max-w-lg mx-auto px-4 pt-6">
        <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </button>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

// ── Step components ───────────────────────────────────────────────────────────

function MoodStep({ selected, onSelect }: { selected: number | null; onSelect: (v: number) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {MOODS.map((m) => {
          const isSelected = selected === m.value;
          return (
            <motion.button
              key={m.value}
              type="button"
              onClick={() => onSelect(m.value)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              animate={isSelected ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.2 }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-colors ${
                isSelected
                  ? 'bg-primary/10 border-primary'
                  : 'bg-card border-border hover:bg-muted'
              }`}
            >
              <span className="text-3xl">{m.emoji}</span>
              <span className={`text-xs font-medium text-center leading-tight ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                {m.label}
              </span>
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground pt-1">Tap to select — we'll move on automatically</p>
    </div>
  );
}

function StressStep({ selected, onSelect }: { selected: number | null; onSelect: (v: number) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {STRESS_LEVELS.map((s) => {
          const isSelected = selected === s.value;
          return (
            <motion.button
              key={s.value}
              type="button"
              onClick={() => onSelect(s.value)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              animate={isSelected ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.2 }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-colors ${
                isSelected
                  ? 'bg-primary/10 border-primary'
                  : 'bg-card border-border hover:bg-muted'
              }`}
            >
              <span className="text-3xl">{s.emoji}</span>
              <span className={`text-xs font-medium text-center leading-tight ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                {s.label}
              </span>
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground pt-1">Tap to select — we'll move on automatically</p>
    </div>
  );
}

function TagsStep({
  selected, onChange, onNext,
}: {
  selected: string[];
  onChange: (tags: string[]) => void;
  onNext: () => void;
}) {
  const STORAGE_KEY = 'checkin_custom_feeling_tags';
  const MAX_CUSTOM = 5;
  const MAX_LEN = 24;

  const [customTags, setCustomTags] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]).slice(0, MAX_CUSTOM) : [];
    } catch { return []; }
  });
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const builtInIds = new Set(FEELING_OPTIONS.map(o => o.id));

  const persist = (next: string[]) => {
    setCustomTags(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((t) => t !== id) : [...selected, id]);
  };

  const handleAdd = () => {
    const cleaned = draft.replace(/[^\p{L}\p{N}\s'-]/gu, '').trim().slice(0, MAX_LEN);
    if (!cleaned) return;
    const id = `custom:${cleaned.toLowerCase()}`;
    if (builtInIds.has(cleaned.toLowerCase())) return;
    if (customTags.includes(id)) return;
    if (customTags.length >= MAX_CUSTOM) return;
    const next = [...customTags, id];
    persist(next);
    onChange([...selected, id]);
    setDraft('');
    setAdding(false);
  };

  const removeCustom = (id: string) => {
    persist(customTags.filter(c => c !== id));
    onChange(selected.filter(s => s !== id));
  };

  const labelFor = (id: string) => id.startsWith('custom:') ? id.slice(7).replace(/\b\w/g, c => c.toUpperCase()) : id;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FEELING_OPTIONS.map(({ id, icon: Icon, label }) => {
          const isSelected = selected.includes(id);
          return (
            <motion.button
              key={id}
              type="button"
              onClick={() => toggle(id)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium border transition-colors ${
                isSelected
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </motion.button>
          );
        })}
        {customTags.map((id) => {
          const isSelected = selected.includes(id);
          return (
            <span
              key={id}
              className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-sm font-medium border transition-colors ${
                isSelected
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(id)}
                className="inline-flex items-center gap-1.5"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {labelFor(id)}
              </button>
              <button
                type="button"
                aria-label={`Remove ${labelFor(id)}`}
                onClick={(e) => { e.stopPropagation(); removeCustom(id); }}
                className={`ml-0.5 h-5 w-5 inline-flex items-center justify-center rounded-full hover:bg-background/20 ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}
              >
                <span className="text-xs leading-none">×</span>
              </button>
            </span>
          );
        })}
      </div>

      {adding ? (
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, MAX_LEN))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); handleAdd(); }
              if (e.key === 'Escape') { setAdding(false); setDraft(''); }
            }}
            placeholder="Name your own feeling…"
            className="flex-1 px-3 py-2 rounded-full text-sm border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            maxLength={MAX_LEN}
          />
          <Button type="button" size="sm" variant="outline" onClick={handleAdd} disabled={!draft.trim()}>Add</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => { setAdding(false); setDraft(''); }}>Cancel</Button>
        </div>
      ) : (
        customTags.length < MAX_CUSTOM && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            <span className="text-base leading-none">+</span> Add your own
          </button>
        )
      )}

      <Button
        variant={selected.length > 0 ? 'hero' : 'outline'}
        className="w-full mt-2"
        onClick={onNext}
      >
        {selected.length > 0 ? `Continue with ${selected.length} selected` : 'Skip — nothing fits'}
        <ArrowRight className="h-4 w-4 ml-1" />
      </Button>
    </div>
  );
}

function GroundingStep({ onNext }: { onNext: () => void }) {
  const steps = [
    { num: 5, sense: 'things you can see', emoji: '👁️' },
    { num: 4, sense: 'things you can touch or feel', emoji: '🤲' },
    { num: 3, sense: 'things you can hear', emoji: '👂' },
    { num: 2, sense: 'things you can smell', emoji: '👃' },
    { num: 1, sense: 'thing you can taste', emoji: '👅' },
  ];
  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-secondary/10 border border-secondary/20 space-y-3">
        <p className="text-sm text-muted-foreground text-center italic">Notice {'\u2014'} breathe {'\u2014'} you're here.</p>
        <div className="space-y-2">
          {steps.map((s) => (
            <div key={s.num} className="flex items-center gap-3 text-sm text-foreground">
              <span className="text-lg leading-none">{s.emoji}</span>
              <span><span className="font-semibold text-secondary-foreground">{s.num}</span> {s.sense}</span>
            </div>
          ))}
        </div>
      </div>
      <Button variant="hero" className="w-full" onClick={onNext}>
        I'm ready to continue <ArrowRight className="h-4 w-4 ml-1" />
      </Button>
      <p className="text-center text-xs text-muted-foreground">Take your time — there's no rush.</p>
    </div>
  );
}

function ReflectStep({
  mood, reflection, onChange, onSubmit, loading, textareaRef, isTraumaMode,
}: {
  mood: number;
  reflection: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  isTraumaMode?: boolean;
}) {
  return (
    <div className="space-y-4">
      <JournalPrompts mood={mood} onSelect={(prompt: string) => { if (!reflection) onChange(prompt); }} />
      <Textarea
        ref={textareaRef}
        placeholder={isTraumaMode
          ? "Write what feels right, or leave this blank — you've already shown up."
          : "Whatever's on your mind… or leave it empty."}
        value={reflection}
        onChange={(e) => onChange(e.target.value.slice(0, 200))}
        className="resize-none text-sm"
        rows={4}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{reflection.length}/200</span>
      </div>
      <Button
        variant="hero"
        className="w-full"
        onClick={onSubmit}
        disabled={loading}
      >
        {loading ? 'Saving…' : 'Complete check-in'}
        <CheckCircle2 className="h-4 w-4 ml-1" />
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        {isTraumaMode
          ? 'This is entirely optional — you\'ve already done something brave.'
          : 'This is optional — tap above to save without writing anything'}
      </p>
    </div>
  );
}
