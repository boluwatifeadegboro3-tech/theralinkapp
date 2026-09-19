import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useSmartBack } from '@/hooks/useSmartBack';

const STEPS = [
  {
    id: 'arrived',
    eyebrow: 'Step 1 of 3 · about a minute',
    title: 'What landed today?',
    helper: 'One thing. small or big. that you\'re carrying out of today.',
    placeholder: 'A meeting that drained me. A laugh I needed. Something a friend said…',
  },
  {
    id: 'soft',
    eyebrow: 'Step 2 of 3',
    title: 'Where can you be a little softer with yourself tonight?',
    helper: 'Not a fix. Just a small kindness.',
    placeholder: 'Skip the dishes. Phone in another room. Earlier bed.',
  },
  {
    id: 'tomorrow',
    eyebrow: 'Step 3 of 3',
    title: 'What\'s the smallest next thing tomorrow?',
    helper: 'One sentence. Not the whole list.',
    placeholder: 'Reply to that one email. Drink water before coffee.',
  },
];

export default function EveningRitual() {
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const update = (v: string) => {
    const next = [...answers];
    next[step] = v.slice(0, 5000);
    setAnswers(next);
  };

  const next = async () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!user) return;
    // Store the person's own words, not the questions. Short labels keep the
    // entry readable in history without turning it into a transcript.
    const LABELS = ['What landed', 'Being softer', 'Tomorrow'];
    const composed = STEPS.map((_, i) => (answers[i]?.trim() ? `${LABELS[i]}: ${answers[i].trim()}` : null))
      .filter(Boolean)
      .join('\n\n');
    if (!composed) {
      // Nothing written across all three steps — there's nothing to save.
      setDone(true);
      setTimeout(() => navigate('/dashboard'), 2200);
      return;
    }
    setSaving(true);
    const { error } = await (supabase as any).from('check_ins').insert({
      user_id: user.id,
      mode: 'evening_ritual',
      title: 'Closing the day',
      reflection_text: composed,
      free_text: composed,
      opening_answer: answers[0]?.trim() || null,
      one_sentence: answers[2]?.trim() || null,
      feeling_tags: ['evening_ritual'],
      mood_int: null,
      stress_int: null,
      sleep_quality_int: null,
      energy_level_int: null,
      additional_notes: {
        source: 'evening_ritual',
        prompts: STEPS.map((item, index) => ({
          question: item.title,
          answer: answers[index]?.trim() || '',
        })),
      },
    });
    setSaving(false);
    if (error) {
      toast.error('Could not save tonight\'s reflection');
      return;
    }
    toast.success('Saved to your history');
    setDone(true);
    setTimeout(() => navigate('/dashboard'), 2200);
  };

  // Backing out of the first step is a cancel, not just a step-back — if this
  // ritual was opened from a check-in's recommended steps, goBack() returns
  // to that step list instead of dumping them on the dashboard and losing it.
  const back = () => (step > 0 ? setStep(step - 1) : goBack());

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
            <Check className="h-6 w-6" />
          </div>
          <h2 className="font-display font-light text-2xl text-foreground mb-3">
            That's enough for tonight.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            You closed the day. Sleep when you can.
          </p>
        </div>
      </div>
    );
  }

  const s = STEPS[step];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="px-4 h-14 flex items-center">
        <Button variant="ghost" size="icon" onClick={back} aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </header>
      <main className="flex-1 flex items-center justify-center px-5">
        <div className="w-full max-w-md space-y-6">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{s.eyebrow}</p>
          <h1 className="font-display font-light text-2xl md:text-3xl text-foreground leading-tight tracking-tight">
            {s.title}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{s.helper}</p>

          <Textarea
            autoFocus
            value={answers[step]}
            onChange={(e) => update(e.target.value)}
            placeholder={s.placeholder}
            rows={5}
            className="text-base resize-none"
          />

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={next}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              disabled={saving}
            >
              Skip
            </button>
            <Button onClick={next} disabled={saving} className="rounded-full px-6">
              {step === STEPS.length - 1 ? (saving ? 'Closing…' : 'Close the day') : 'Next'}
              {step < STEPS.length - 1 && <ArrowRight className="h-4 w-4 ml-1.5" />}
            </Button>
          </div>

          <div className="flex gap-1.5 pt-4">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
