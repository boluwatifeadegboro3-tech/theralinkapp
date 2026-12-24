import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TheralinkLogo } from "@/components/TheralinkLogo";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useTranslation } from "react-i18next";
import { useSay } from '@/i18n/plain';

type Phase = "intro" | "breathe" | "ground" | "after";

const BREATH_ROUNDS = 3;
// Physiological sigh: two inhales through the nose, one long exhale.
const BREATH_STEPS = [
  { key: "breatheIn", ms: 2500, scale: 0.85 },
  { key: "secondSip", ms: 1200, scale: 1 },
  { key: "breatheOut", ms: 6000, scale: 0.55 },
] as const;

const GROUND_COUNT = 5;

export default function Reset() {
  const say = useSay();
  usePageMeta({
    title: "60-second calm reset | Theralink",
    description:
      "A free, guided 60-second breathing and grounding reset for panic and anxiety. No sign-up needed.",
  });
  const { t } = useTranslation("common");
  const groundSteps = t("reset.groundSteps", { returnObjects: true }) as string[];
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
        <Link to="/" aria-label={say('Theralink home')}><TheralinkLogo size="md" /></Link>
        <Link to="/get-help" className="text-sm font-medium text-destructive hover:underline">
          {t("reset.urgentHelp")}
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pb-12">
        <div className="w-full max-w-md text-center space-y-8">
          {phase === "intro" && (
            <>
              <div className="space-y-3">
                <h1 className="font-display text-3xl text-foreground">{t("reset.introTitle")}</h1>
                <p className="text-muted-foreground">
                  {t("reset.introBody")}
                </p>
              </div>
              <Button size="lg" className="w-full" onClick={() => setPhase("breathe")}>
                {t("reset.start")}
              </Button>
            </>
          )}

          {phase === "breathe" && (
            <>
              <p className="text-sm text-muted-foreground">{t("reset.breathCount", { current: round + 1, total: BREATH_ROUNDS })}</p>
              <div className="mx-auto flex h-56 w-56 items-center justify-center" aria-hidden="true">
                <div
                  className="h-full w-full rounded-full bg-primary/15 border border-primary/30 motion-safe:transition-transform ease-in-out"
                  style={{ transform: `scale(${current.scale})`, transitionDuration: `${current.ms}ms` }}
                />
              </div>
              <p className="text-xl text-foreground" aria-live="polite">{t(`reset.${current.key}`)}</p>
              <Button variant="ghost" onClick={() => setPhase("ground")}>{t("reset.skip")}</Button>
            </>
          )}

          {phase === "ground" && (
            <>
              <p className="text-sm text-muted-foreground">{t("reset.stepCount", { current: ground + 1, total: GROUND_COUNT })}</p>
              <p className="font-display text-2xl text-foreground" aria-live="polite">{groundSteps[ground]}</p>
              <p className="text-sm text-muted-foreground">{t("reset.takeTime")}</p>
              <Button
                size="lg"
                className="w-full"
                onClick={() => (ground < GROUND_COUNT - 1 ? setGround(ground + 1) : setPhase("after"))}
              >
                {ground < GROUND_COUNT - 1 ? t("reset.next") : t("reset.done")}
              </Button>
            </>
          )}

          {phase === "after" && (
            <>
              <div className="space-y-3">
                <h1 className="font-display text-3xl text-foreground">{t("reset.afterTitle")}</h1>
                <p className="text-muted-foreground">
                  {t("reset.afterBody")}
                </p>
              </div>
              <div className="space-y-3">
                <Button asChild size="lg" className="w-full">
                  <Link to="/onboarding">{t("reset.createAccount")}</Link>
                </Button>
                <Button variant="outline" className="w-full" onClick={() => { setRound(0); setStep(0); setGround(0); setPhase("breathe"); }}>
                  {t("reset.again")}
                </Button>
              </div>
            </>
          )}

          <p className="text-xs text-muted-foreground">
            {t("reset.disclaimer")}{" "}
            <Link to="/get-help" className="underline">{t("reset.disclaimerLink")}</Link>.
          </p>
        </div>
      </main>
    </div>
  );
}
