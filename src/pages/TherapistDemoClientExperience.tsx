import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Smile, NotebookPen, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { usePageMeta } from '@/hooks/usePageMeta';

const STEPS = ['checkin', 'journal', 'focus', 'done'] as const;
type Step = (typeof STEPS)[number];

export default function TherapistDemoClientExperience() {
  usePageMeta({ title: 'Client experience preview · TheraLink', description: 'Preview the client check in flow.' });
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('checkin');

  const idx = STEPS.indexOf(step);
  const next = () => setStep(STEPS[Math.min(idx + 1, STEPS.length - 1)]);
  const prev = () =>
    idx === 0 ? navigate('/therapist/demo-client') : setStep(STEPS[idx - 1]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-md px-5 py-8 md:py-12">
        <button
          onClick={prev}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-900 px-4 py-3 text-xs mb-5">
          Preview · This is what your clients see. Nothing is saved.
        </div>

        <div className="mb-5 flex items-center gap-2">
          {STEPS.slice(0, -1).map((s, i) => (
            <span
              key={s}
              className={`h-1 flex-1 rounded-full ${
                i <= idx ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        {step === 'checkin' && (
          <section className="rounded-2xl border border-card-border bg-card p-6">
            <div className="flex items-center gap-2 mb-1">
              <Smile className="h-5 w-5 text-primary" />
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Daily check in
              </p>
            </div>
            <h2 className="font-display text-xl text-foreground mb-5">
              How are you today?
            </h2>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Mood</span>
                  <span>5 / 10</span>
                </div>
                <Slider defaultValue={[5]} max={10} step={1} disabled />
              </div>
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Stress</span>
                  <span>7 / 10</span>
                </div>
                <Slider defaultValue={[7]} max={10} step={1} disabled />
              </div>
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Sleep last night</span>
                  <span>5 hours</span>
                </div>
                <Slider defaultValue={[5]} max={12} step={1} disabled />
              </div>
            </div>
          </section>
        )}

        {step === 'journal' && (
          <section className="rounded-2xl border border-card-border bg-card p-6">
            <div className="flex items-center gap-2 mb-1">
              <NotebookPen className="h-5 w-5 text-primary" />
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Journal
              </p>
            </div>
            <h2 className="font-display text-xl text-foreground mb-4">
              What's on your mind?
            </h2>
            <div className="rounded-xl border border-input bg-muted/30 p-4 text-foreground italic leading-relaxed">
              "I've been struggling with work and haven't been sleeping. Every
              meeting feels like a wall I can't get past."
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Their words go straight to your dashboard — tagged and ready before
              the session.
            </p>
          </section>
        )}

        {step === 'focus' && (
          <section className="rounded-2xl border border-card-border bg-card p-6">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-5 w-5 text-primary" />
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Today's focus
              </p>
            </div>
            <h2 className="font-display text-xl text-foreground mb-3">
              One small thing today
            </h2>
            <p className="text-foreground leading-relaxed">
              Try a 4-7-8 breath before your first meeting. Notice if your
              shoulders drop after.
            </p>
          </section>
        )}

        {step === 'done' && (
          <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center">
            <h2 className="font-display text-2xl text-foreground">
              That's it.
            </h2>
            <p className="mt-2 text-muted-foreground">
              Two minutes for them. Six days of visibility for you.
            </p>
            <Button
              size="lg"
              className="h-12 mt-6 w-full"
              onClick={() => navigate('/therapist')}
            >
              Add my first client
            </Button>
            <button
              type="button"
              onClick={() => navigate('/therapist/demo-client')}
              className="mt-3 text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
            >
              Re-open the sample client
            </button>
          </section>
        )}

        {step !== 'done' && (
          <div className="mt-6 flex justify-end">
            <Button onClick={next} className="gap-2">
              {step === 'focus' ? 'Finish' : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
