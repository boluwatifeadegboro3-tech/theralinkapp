import { useSay } from '@/i18n/plain';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Compass, LifeBuoy, ListChecks, MessageCircle, PenLine, Phone } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { GuidedStepsMoment, type GuidedStep } from '@/components/moments/GuidedStepsMoment';
import { CUSTOM_MOMENT_MAX, CUSTOM_MOMENT_ROUTE, MomentMatches } from '@/components/moments/MakeOwnMoment';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { clearMomentState, momentStorageKey, readMomentState, writeMomentState } from '@/lib/momentContinuity';
import { fallbackPlan, normalizePlan, type CustomPlan, type CustomStep } from '@/lib/customMoment';
import { scanForCrisisLanguage } from '@/lib/riskDetection';

const ICONS = { choice: Compass, write: PenLine, do: CheckCircle2 } as const;

function toGuidedSteps(plan: CustomPlan): GuidedStep[] {
  return plan.steps.map((s: CustomStep, i): GuidedStep => {
    if (s.kind === 'choice') return { icon: ICONS.choice, label: s.label, body: s.body, kind: 'choice', field: `choice_${i}`, options: s.options };
    if (s.kind === 'write') return { icon: ICONS.write, label: s.label, body: s.body, kind: 'write', field: `write_${i}`, placeholder: s.placeholder };
    return { icon: i === plan.steps.length - 1 ? ListChecks : ICONS.do, label: s.label, body: s.body, durationSeconds: s.seconds, waitForTap: !s.seconds };
  });
}

/**
 * "Make your own Moment": the person writes what is going on and gets short,
 * practical steps for it that behave exactly like every other Moment (one card
 * at a time, choices, writing that gives something back, the same ending).
 * The built plan is kept in this Moment's session state, so a detour to Thera
 * returns to the same steps.
 */
export default function CustomMoment() {
  const { t, i18n } = useTranslation('moments');
  const say = useSay();
  const { user } = useAuth();
  const location = useLocation();
  usePageMeta({ title: t('makeOwn.metaTitle', 'Make your own Moment'), description: t('makeOwn.metaDescription', 'Write what is going on and get short, practical steps for it.') });

  const planKey = user ? momentStorageKey(user.id, CUSTOM_MOMENT_ROUTE, 'plan') : null;
  const incoming = typeof (location.state as { about?: unknown } | null)?.about === 'string'
    ? ((location.state as { about: string }).about).trim().slice(0, CUSTOM_MOMENT_MAX)
    : '';
  const [plan, setPlan] = useState<CustomPlan | null>(() => (planKey ? readMomentState<CustomPlan | null>(planKey, null) : null));
  const [about, setAbout] = useState(incoming || plan?.about || '');
  const [building, setBuilding] = useState(false);
  const [unsafe, setUnsafe] = useState(false);

  const build = async (text: string) => {
    const words = text.trim().slice(0, CUSTOM_MOMENT_MAX);
    if (!words || building) return;
    if (scanForCrisisLanguage(words).flagged) { setUnsafe(true); return; }
    setUnsafe(false);
    setBuilding(true);
    let next: CustomPlan | null = null;
    try {
      const controller = new AbortController();
      const watchdog = setTimeout(() => controller.abort(), 14000);
      try {
        const { data } = await supabase.functions.invoke('custom-moment', { body: { about: words, language: i18n.language }, signal: controller.signal });
        if ((data as { crisis?: boolean } | null)?.crisis) { setUnsafe(true); setBuilding(false); return; }
        next = normalizePlan(data, words);
      } finally {
        clearTimeout(watchdog);
      }
    } catch { /* the practical fallback below always works */ }
    const finalPlan = next ?? fallbackPlan(words, (key, fallback) => t(key, say(fallback)));
    // A new plan starts a fresh Moment: earlier answers belonged to the last one.
    if (user) clearMomentState(user.id, CUSTOM_MOMENT_ROUTE);
    if (planKey) writeMomentState(planKey, finalPlan);
    setPlan(finalPlan);
    setBuilding(false);
  };

  // Arriving from "Make my steps" with new words builds straight away.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time build from the words passed in router state
    if (incoming && incoming !== plan?.about) void build(incoming);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps = useMemo(() => (plan ? toGuidedSteps(plan) : []), [plan]);

  if (plan && !building) {
    return (
      <GuidedStepsMoment
        key={plan.createdAt}
        momentId="custom"
        route={CUSTOM_MOMENT_ROUTE}
        resumeTitle={plan.title}
        toolType="custom_moment"
        headingPlain={t('makeOwn.headingPlain', 'Your')}
        headingEmphasis={t('makeOwn.headingEmphasis', 'Moment')}
        subtitle={plan.about}
        howItWorks=""
        steps={steps}
        finishLabel={t('makeOwn.finish', 'Finish this Moment')}
        doneText={t('makeOwn.done', 'You worked through it, step by step.')}
      />
    );
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void build(about); };

  return (
    <MomentChrome hero={{ title: <>{t('makeOwn.headingPlain', 'Your')} <em>{t('makeOwn.headingEmphasis', 'Moment')}</em></>, kicker: t('makeOwn.kicker', 'Make your own') }}>
      {building ? (
        <div role="status" className="flex flex-col items-center gap-4 py-16 text-center">
          <BrandLoader size="lg" className="text-primary" />
          <p className="text-[15px] text-muted-foreground">{t('makeOwn.building', 'Putting your steps together…')}</p>
        </div>
      ) : unsafe ? (
        <section aria-labelledby="custom-unsafe" className="rounded-2xl border border-destructive/30 bg-card p-5 text-left">
          <h2 id="custom-unsafe" className="flex items-center gap-2 font-display text-[20px] text-foreground">
            <LifeBuoy className="h-5 w-5 text-destructive" aria-hidden="true" />
            {t('makeOwn.unsafeTitle', 'This sounds like more than a Moment can hold')}
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
            {t('makeOwn.unsafeBody', 'If you might not be safe, please talk to a person now. You do not have to go through this alone.')}
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <Link to="/get-help" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-destructive px-6 text-[15px] font-semibold text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Phone className="h-4 w-4" aria-hidden="true" />{t('makeOwn.getHelp', 'Get help now')}
            </Link>
            <Link to="/thera?from=moment_custom" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-card-border bg-card px-6 text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />{t('makeOwn.talkToThera', 'Talk to Thera')}
            </Link>
          </div>
        </section>
      ) : (
        <form onSubmit={submit} className="text-left">
          <label htmlFor="custom-about" className="block font-display text-[22px] leading-tight text-foreground">{t('makeOwn.label', "What's going on?")}</label>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">
            {t('makeOwn.help', 'A sentence or two is enough. Theralink builds short, practical steps for it.')}
          </p>
          <textarea
            id="custom-about"
            value={about}
            maxLength={CUSTOM_MOMENT_MAX}
            rows={4}
            onChange={(e) => setAbout(e.target.value)}
            placeholder={t('makeOwn.placeholder', 'e.g. My landlord wants me out by Friday')}
            className="mt-4 w-full resize-none rounded-2xl border border-card-border bg-card p-4 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <MomentMatches about={about} />
          <button
            type="submit"
            disabled={!about.trim()}
            className="mt-4 h-12 w-full rounded-full bg-forest text-[15px] font-semibold text-forest-foreground transition-opacity disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('makeOwn.submit', 'Make my steps')}
          </button>
        </form>
      )}
    </MomentChrome>
  );
}
