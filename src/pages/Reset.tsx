import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TheralinkLogo } from "@/components/TheralinkLogo";
import { usePageMeta } from "@/hooks/usePageMeta";

type Phase = "intro" | "breathe" | "ground" | "after";

const BREATH_ROUNDS = 3;
// Physiological sigh: two inhales through the nose, one long exhale.
const BREATH_STEPS = [
  { label: "Breathe in through your nose", ms: 2500, scale: 0.85 },
  { label: "A second, shorter sip of air", ms: 1200, scale: 1 },
  { label: "Long, slow breath out through your mouth", ms: 6000, scale: 0.55 },
];

const GROUND_STEPS = [
  "Name 5 things you can see",
  "Notice 4 things you can feel, like your feet on the floor",
  "Listen for 3 things you can hear",
  "Find 2 things you can smell",
  "Notice 1 thing you can taste",
];

export default function Reset() {
  usePageMeta({
    title: "60-second calm reset | Theralink",
    description:
      "A free, guided 60-second breathing and grounding reset for panic and anxiety. No sign-up needed.",
  });
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const [ground, setGround] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (phase !== "breathe") return;
    timer.current = window.setTimeout(() => {
      if (step < BREATH_STEPS.length - 1) return setStep(step + 1);
      if (round < BREATH_ROUNDS - 1) {
        setRound(round + 1);
        return setStep(0);
      }
      setPhase("ground");
    }, BREATH_STEPS[step].ms);
    return () => window.clearTimeout(timer.current);
  }, [phase, step, round]);

  const current = BREATH_STEPS[step];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between px-5 py-4">
        <Link to="/" aria-label="Theralink home"><TheralinkLogo size="md" /></Link>
        <Link to="/get-help" className="text-sm font-medium text-destructive hover:underline">
          In danger? Get urgent help
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pb-12">
        <div className="w-full max-w-md text-center space-y-8">
          {phase === "intro" && (
            <>
              <div className="space-y-3">
                <h1 className="font-display text-3xl text-foreground">Let's slow things down</h1>
                <p className="text-muted-foreground">
                  One minute. Three slow breaths to settle your body, then a short grounding step.
                  Free, no sign-up.
                </p>
              </div>
              <Button size="lg" className="w-full" onClick={() => setPhase("breathe")}>
                Start the reset
              </Button>
            </>
          )}

          {phase === "breathe" && (
            <>
              <p className="text-sm text-muted-foreground">Breath {round + 1} of {BREATH_ROUNDS}</p>
              <div className="mx-auto flex h-56 w-56 items-center justify-center" aria-hidden="true">
                <div
                  className="h-full w-full rounded-full bg-primary/15 border border-primary/30 motion-safe:transition-transform ease-in-out"
                  style={{ transform: `scale(${current.scale})`, transitionDuration: `${current.ms}ms` }}
                />
              </div>
              <p className="text-xl text-foreground" aria-live="polite">{current.label}</p>
              <Button variant="ghost" onClick={() => setPhase("ground")}>Skip to grounding</Button>
            </>
          )}

          {phase === "ground" && (
            <>
              <p className="text-sm text-muted-foreground">Step {ground + 1} of {GROUND_STEPS.length}</p>
              <p className="font-display text-2xl text-foreground" aria-live="polite">{GROUND_STEPS[ground]}</p>
              <p className="text-sm text-muted-foreground">Take your time. Tap when you're ready.</p>
              <Button
                size="lg"
                className="w-full"
                onClick={() => (ground < GROUND_STEPS.length - 1 ? setGround(ground + 1) : setPhase("after"))}
              >
                {ground < GROUND_STEPS.length - 1 ? "Next" : "Done"}
              </Button>
            </>
          )}

          {phase === "after" && (
            <>
              <div className="space-y-3">
                <h1 className="font-display text-3xl text-foreground">Well done for pausing</h1>
                <p className="text-muted-foreground">
                  Theralink is free for individuals. Save how you felt, keep tools like this one
                  close, and see what helps you over time.
                </p>
              </div>
              <div className="space-y-3">
                <Button asChild size="lg" className="w-full">
                  <Link to="/auth?mode=signup">Create your free account</Link>
                </Button>
                <Button variant="outline" className="w-full" onClick={() => { setRound(0); setStep(0); setGround(0); setPhase("breathe"); }}>
                  Do it again
                </Button>
              </div>
            </>
          )}

          <p className="text-xs text-muted-foreground">
            Theralink is not an emergency service. If you might hurt yourself or someone else,{" "}
            <Link to="/get-help" className="underline">find urgent help now</Link>.
          </p>
        </div>
      </main>
    </div>
  );
}
