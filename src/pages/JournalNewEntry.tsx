import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Sparkles, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';

// ── Types ─────────────────────────────────────────────────────────────────────
const STEPS = ['intro', 'prompt1', 'prompt2', 'prompt3', 'freewrite', 'done'] as const;
type Step = typeof STEPS[number];

const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40 }),
};

const DAILY_PROMPTS: Record<number, [string, string, string]> = {
  0: ['How are you feeling as the week ends?', 'What was the hardest moment this week?', 'What would you like more of next week?'],
  1: ['What\'s weighing on your mind right now?', 'Where in your body do you feel any tension?', 'What would it mean to let some of that go?'],
  2: ['What happened today that\'s worth naming?', 'Were there any moments of ease or lightness?', 'What do you need tonight?'],
  3: ['What surprised you about yourself lately?', 'Is there something you\'ve been avoiding thinking about?', 'If you could change one thing right now, what would it be?'],
  4: ['What are you holding onto that deserves to be released?', 'How have you been showing up for yourself this week?', 'What does rest look like for you right now?'],
  5: ['What\'s one thing going right, even slightly?', 'What\'s draining you most at the moment?', 'What support do you need but haven\'t asked for?'],
  6: ['What does a good day feel like to you?', 'What\'s something from this week you\'re proud of?', 'Where do you want to be, emotionally, by this time next week?'],
};

function getPrompts(): [string, string, string] {
  return DAILY_PROMPTS[new Date().getDay()];
}

// ── Thera avatar bubble ───────────────────────────────────────────────────────
function TheraBubble({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 mb-6">
      <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="h-4 w-4 text-primary" />
      </div>
      <div className="relative bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-xs">
        <p className="text-base font-medium text-foreground leading-snug">{text}</p>
        <div className="absolute -left-1.5 top-3 w-3 h-3 bg-card border-l border-t border-border rotate-[-45deg]" />
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function JournalNewEntry() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const textRef = useRef<HTMLTextAreaElement>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [freeWrite, setFreeWrite] = useState('');
  const [saving, setSaving] = useState(false);

  const prompts = getPrompts();
  const currentStep = STEPS[stepIndex];
  const promptIndex = stepIndex - 1; // steps 1-3 = prompts 0-2

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (currentStep !== 'intro' && currentStep !== 'done' && currentStep !== 'freewrite') {
      setTimeout(() => textRef.current?.focus(), 350);
    }
  }, [currentStep]);

  const goTo = (idx: number) => {
    setDirection(idx > stepIndex ? 1 : -1);
    setStepIndex(idx);
  };

  const canNext = () => {
    if (currentStep === 'intro') return true;
    if (currentStep === 'done') return false;
    return answers[promptIndex]?.trim().length > 0;
  };

  const handleNext = () => {
    if (stepIndex < STEPS.length - 1) goTo(stepIndex + 1);
  };

  const handleSkip = () => {
    if (stepIndex < STEPS.length - 1) goTo(stepIndex + 1);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const promptEntries = prompts
        .map((p, i) => answers[i]?.trim() ? `${p}\n${answers[i].trim()}` : null)
        .filter(Boolean)
        .join('\n\n');

      const freeWriteEntry = freeWrite.trim() ? `Your thoughts:\n${freeWrite.trim()}` : null;

      const combined = [promptEntries, freeWriteEntry].filter(Boolean).join('\n\n');

      if (!combined.trim()) {
        toast({ title: 'Nothing to save', description: 'Write something first.', variant: 'destructive' });
        setSaving(false);
        return;
      }

      // Save as a check-in reflection (no mood/stress — pure journal entry)
      const { error } = await supabase.from('check_ins').insert({
        user_id: user.id,
        mood_int: 5,
        stress_int: 5,
        reflection_text: combined.slice(0, 1000),
        feeling_tags: [],
      });

      if (error) throw error;
      goTo(STEPS.indexOf('done'));
    } catch (err: any) {
      toast({ title: 'Could not save', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const progressPct = (stepIndex / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col pb-24 md:pb-8">
      {/* Header */}
      <div className="container max-w-lg mx-auto px-4 pt-6 flex items-center justify-between">
        <button
          onClick={() => stepIndex > 0 ? goTo(stepIndex - 1) : navigate('/journal')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          {stepIndex > 0 ? 'Back' : 'Journal'}
        </button>
        <Link to="/dashboard" className="flex items-center gap-1.5">
          <TheralinkLogo size="sm" />
          <span className="text-sm font-semibold text-foreground">THERALINK</span>
        </Link>
        <div className="w-16" />
      </div>

      {/* Progress */}
      {currentStep !== 'done' && (
        <div className="container max-w-lg mx-auto px-4 mt-4">
          <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      {/* Content */}
      <div className="container max-w-lg mx-auto px-4 mt-8 flex-1">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="space-y-4"
          >
            {currentStep === 'intro' && (
              <div className="space-y-6">
                <TheraBubble text="I'll ask you three gentle questions. You can skip any, or just write freely." />
                <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-2xl border border-border/50">
                  <BookOpen className="h-5 w-5 text-muted-foreground shrink-0" />
                  <p className="text-sm text-muted-foreground">Your reflections are private and only shared with your therapist if you choose to.</p>
                </div>
                <Button className="w-full" size="lg" onClick={handleNext}>
                  Let's begin <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}

            {(currentStep === 'prompt1' || currentStep === 'prompt2' || currentStep === 'prompt3') && (
              <div className="space-y-4">
                <TheraBubble text={prompts[promptIndex]} />
                <Textarea
                  ref={textRef}
                  value={answers[promptIndex]}
                  onChange={(e) => {
                    const newAnswers = [...answers];
                    newAnswers[promptIndex] = e.target.value;
                    setAnswers(newAnswers);
                  }}
                  placeholder="Write as much or as little as you want…"
                  rows={6}
                  className="resize-none text-base leading-relaxed border-primary/20 focus:border-primary/50"
                />
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSkip}
                    className="text-muted-foreground"
                  >
                    Skip
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleNext}
                    disabled={saving}
                  >
                    Next →
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 'freewrite' && (
              <div className="space-y-4">
                <TheraBubble text="Is there anything else on your mind? This space is entirely yours." />
                <Textarea
                  value={freeWrite}
                  onChange={(e) => setFreeWrite(e.target.value)}
                  placeholder="Write freely — no prompts, no structure…"
                  rows={8}
                  className="resize-none text-base leading-relaxed border-primary/20 focus:border-primary/50"
                />
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSave}
                    className="text-muted-foreground"
                    disabled={saving}
                  >
                    Skip
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? 'Saving…' : 'Save reflection'}
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 'done' && (
              <div className="text-center space-y-5 pt-6">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 14, stiffness: 260 }}
                  className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto"
                >
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                  <h2 className="text-xl font-bold text-foreground">Reflection saved 📖</h2>
                  <p className="text-sm text-muted-foreground mt-1">Writing things down matters more than you think.</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col gap-3 pt-2"
                >
                  <Button className="w-full" asChild>
                    <Link to="/journal">View my journal</Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/dashboard">Back to dashboard</Link>
                  </Button>
                </motion.div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
