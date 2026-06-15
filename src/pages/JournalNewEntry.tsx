import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Sparkles, CheckCircle2, ArrowRight, BookOpen, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useDraftAutosave } from '@/hooks/useDraftAutosave';
import { useSmartBack } from '@/hooks/useSmartBack';

// ── Types ─────────────────────────────────────────────────────────────────────
const GUIDED_STEPS = ['mode', 'intro', 'prompt1', 'prompt2', 'prompt3', 'freewrite', 'done'] as const;
const PLAIN_STEPS = ['mode', 'plain', 'done'] as const;
type Step = (typeof GUIDED_STEPS)[number] | (typeof PLAIN_STEPS)[number];
type Mode = 'guided' | 'plain' | null;

const MAX_LEN = 1000;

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
  const { goBack: goBackSmart } = useSmartBack('/history');
  const { toast } = useToast();
  const textRef = useRef<HTMLTextAreaElement>(null);

  const [mode, setMode] = useState<Mode>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [freeWrite, setFreeWrite] = useState('');
  const [plainText, setPlainText] = useState('');
  const [saving, setSaving] = useState(false);

  const freeDraft = useDraftAutosave('journal_freewrite', freeWrite, setFreeWrite);
  const plainDraft = useDraftAutosave('journal_plain', plainText, setPlainText);

  const prompts = getPrompts();
  const steps = mode === 'plain' ? PLAIN_STEPS : GUIDED_STEPS;
  const currentStep: Step = steps[stepIndex] as Step;
  const promptIndex = stepIndex - 2; // in guided: prompt1 is at index 2

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (currentStep === 'prompt1' || currentStep === 'prompt2' || currentStep === 'prompt3') {
      setTimeout(() => textRef.current?.focus(), 350);
    }
    if (currentStep === 'plain') {
      setTimeout(() => textRef.current?.focus(), 350);
    }
  }, [currentStep]);

  const goTo = (idx: number) => {
    setDirection(idx > stepIndex ? 1 : -1);
    setStepIndex(idx);
  };

  const handleSelectMode = (m: 'guided' | 'plain') => {
    setMode(m);
    setDirection(1);
    setStepIndex(1); // first non-mode step in either flow
  };

  const handleBack = () => {
    if (currentStep === 'mode') {
      navigate('/dashboard');
      return;
    }
    if (currentStep === 'done') {
      navigate('/dashboard');
      return;
    }
    // From any sub-step, exit straight to dashboard so back doesn't loop into the mode picker.
    navigate('/dashboard');
  };

  const handleNext = () => {
    if (stepIndex < steps.length - 1) goTo(stepIndex + 1);
  };

  const handleSkip = () => {
    if (stepIndex < steps.length - 1) goTo(stepIndex + 1);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      let combined = '';

      if (mode === 'plain') {
        combined = plainText.trim();
      } else {
        const promptEntries = prompts
          .map((p, i) => answers[i]?.trim() ? `${p}\n${answers[i].trim()}` : null)
          .filter(Boolean)
          .join('\n\n');

        const freeWriteEntry = freeWrite.trim() ? `Your thoughts:\n${freeWrite.trim()}` : null;
        combined = [promptEntries, freeWriteEntry].filter(Boolean).join('\n\n');
      }

      if (!combined.trim()) {
        toast({ title: 'Nothing to save', description: 'Write something first.', variant: 'destructive' });
        setSaving(false);
        return;
      }

      const trimmed = combined.slice(0, MAX_LEN);
      const firstLine = trimmed
        .replace(/^Your thoughts:\s*/i, '')
        .split('\n')
        .find((l) => l.trim()) || '';
      const title = firstLine.trim().slice(0, 60) || (mode === 'guided' ? 'Guided reflection' : 'Free write');

      const { error } = await supabase.from('check_ins').insert({
        user_id: user.id,
        mood_int: null,
        stress_int: null,
        reflection_text: trimmed,
        feeling_tags: [],
        entry_type: 'journal',
        mode: mode === 'guided' ? 'guided' : 'free',
        title,
      } as any);

      if (error) throw error;
      freeDraft.clear();
      plainDraft.clear();
      goTo(steps.indexOf('done' as any));
    } catch (err: any) {
      toast({ title: 'Could not save', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const showProgress = currentStep !== 'mode' && currentStep !== 'done';
  const progressPct = showProgress ? (stepIndex / (steps.length - 1)) * 100 : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col pb-24 md:pb-8">
      {/* Header */}
      <div className="container max-w-lg mx-auto px-4 pt-6 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          {currentStep === 'mode' ? 'Journal' : 'Back'}
        </button>
        <Link to="/dashboard" className="flex items-center gap-1.5">
          <TheralinkLogo size="sm" />
          <span className="text-sm font-semibold text-foreground">THERALINK</span>
        </Link>
        <div className="w-16" />
      </div>

      {/* Progress */}
      {showProgress && (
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
            key={`${mode ?? 'pick'}-${currentStep}`}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="space-y-4"
          >
            {currentStep === 'mode' && (
              <div className="space-y-5">
                <TheraBubble text="How would you like to journal today?" />

                <button
                  onClick={() => handleSelectMode('guided')}
                  className="w-full text-left p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-card/80 transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-foreground">Guided journaling</h3>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 leading-snug">
                        Three gentle prompts to help you reflect.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleSelectMode('plain')}
                  className="w-full text-left p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-card/80 transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <PenLine className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-foreground">Plain journaling</h3>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 leading-snug">
                        An empty page. Write whatever's on your mind.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            )}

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
                  <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground">
                    Skip
                  </Button>
                  <Button className="flex-1" onClick={handleNext} disabled={saving}>
                    Next →
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 'freewrite' && (
              <div className="space-y-4">
                <TheraBubble text="Is there anything else on your mind? This space is entirely yours." />
                {freeDraft.restored && (
                  <div className="flex items-center justify-between rounded-md bg-primary/5 border border-primary/15 px-3 py-1.5 text-xs text-muted-foreground">
                    <span>Picked up where you left off.</span>
                    <button type="button" onClick={freeDraft.discard} className="underline underline-offset-2 hover:text-foreground">
                      Discard
                    </button>
                  </div>
                )}
                <Textarea
                  value={freeWrite}
                  onChange={(e) => setFreeWrite(e.target.value)}
                  placeholder="Write freely — no prompts, no structure…"
                  rows={8}
                  className="resize-none text-base leading-relaxed border-primary/20 focus:border-primary/50"
                />
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={handleSave} className="text-muted-foreground" disabled={saving}>
                    Skip
                  </Button>
                  <Button className="flex-1" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving…' : 'Save reflection'}
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 'plain' && (
              <div className="space-y-4">
                <TheraBubble text="An empty page. Write whatever's on your mind." />
                {plainDraft.restored && (
                  <div className="flex items-center justify-between rounded-md bg-primary/5 border border-primary/15 px-3 py-1.5 text-xs text-muted-foreground">
                    <span>Picked up where you left off.</span>
                    <button type="button" onClick={plainDraft.discard} className="underline underline-offset-2 hover:text-foreground">
                      Discard
                    </button>
                  </div>
                )}
                <Textarea
                  ref={textRef}
                  value={plainText}
                  onChange={(e) => setPlainText(e.target.value)}
                  placeholder="Start writing…"
                  rows={12}
                  className="resize-none text-base leading-relaxed border-primary/20 focus:border-primary/50"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {plainText.length} {plainText.length === 1 ? 'character' : 'characters'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={handleBack} className="text-muted-foreground" disabled={saving}>
                    Back
                  </Button>
                  <Button className="flex-1" onClick={handleSave} disabled={saving || !plainText.trim()}>
                    {saving ? 'Saving…' : 'Save entry'}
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
                  <h2 className="text-xl font-bold text-foreground">Entry saved 📖</h2>
                  <p className="text-sm text-muted-foreground mt-1">Writing things down matters more than you think.</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col gap-3 pt-2"
                >
                  <Button className="w-full" asChild>
                    <Link to="/history">View my journal</Link>
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => goBackSmart()}>
                    Back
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
