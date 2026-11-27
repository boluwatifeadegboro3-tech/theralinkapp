import { useRef, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, PenLine, Timer, AudioLines, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import heroForest from '@/assets/landing-hero-forest.webp';

type Audience = 'therapist' | 'client';

const ease = [0.22, 0.61, 0.36, 1] as const;

/**
 * Landing hero, built from the approved concept: serif headline on the left,
 * a misty forest on the right with three floating glass product cards.
 * The cards are labelled previews of real Theralink screens — no ratings,
 * logos or testimonials.
 */
export function ConceptHero({ audience, onAudienceChange }: { audience: Audience; onAudienceChange: (a: Audience) => void }) {
  const { t } = useTranslation('landing');
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease } };

  const tabsRef = useRef<HTMLDivElement>(null);

  // Arrow keys move between the audience tabs; Home/End jump to the ends.
  const onTabListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
    const current = tabs.indexOf(document.activeElement as HTMLElement);
    if (current === -1) return;
    const next =
      event.key === 'ArrowRight' ? (current + 1) % tabs.length
        : event.key === 'ArrowLeft' ? (current - 1 + tabs.length) % tabs.length
          : event.key === 'Home' ? 0
            : event.key === 'End' ? tabs.length - 1
              : -1;
    if (next === -1) return;
    event.preventDefault();
    tabs[next].focus();
  };

  const isClient = audience === 'client';

  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-heading">
      {/* Forest backdrop on the right, fading into the cream page */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] lg:block" aria-hidden="true">
        <img
          src={heroForest}
          alt=""
          width={1600}
          height={1200}
          fetchPriority="high"
          className="h-full w-full object-cover"
          style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 30%)', maskImage: 'linear-gradient(to right, transparent 0%, #000 30%)' }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--ll-cream) 0%, transparent 25%)' }} />
      </div>

      <div className="relative mx-auto grid max-w-[1280px] gap-12 px-6 pb-16 pt-12 md:px-12 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-24">
        {/* Copy */}
        <div className="max-w-[620px]">
          <motion.p {...rise(0)} className="mb-5 inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest/10 px-4 py-1.5 text-[13px] font-semibold tracking-tight text-forest shadow-[0_6px_18px_-12px_hsl(var(--forest)/0.6)]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-forest motion-safe:animate-pulse" />
            {t('editorialHero.sectionHeading')}
          </motion.p>
          {/* Audience selector — clear selectable cards */}
          <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{t('editorialHero.chooseOne', 'Choose one to start')}</p>
          <motion.div
            {...rise(0)}
            ref={tabsRef}
            onKeyDown={onTabListKeyDown}
            className="mb-9 grid w-full max-w-[620px] grid-cols-3 gap-2"
            role="tablist"
            aria-orientation="horizontal"
            aria-label={t('editorialHero.audienceAriaLabel')}
          >
            {(['therapist', 'client'] as const).map((a) => (
              <button
                key={a}
                type="button"
                role="tab"
                aria-selected={audience === a}
                onClick={() => onAudienceChange(a)}
                className={`flex min-h-[56px] items-center justify-center rounded-xl border-2 px-2 py-2 text-center text-[13px] font-medium leading-snug tracking-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[14.5px] ${audience === a ? 'border-forest bg-forest text-forest-foreground shadow-sm' : 'border-border bg-card text-foreground hover:border-forest/50'}`}
              >
                {a === 'client' ? t('editorialHero.audienceClient') : t('editorialHero.audienceTherapist')}
              </button>
            ))}
            <Link
              to="/organisations"
              role="tab"
              aria-selected={false}
              className="flex min-h-[56px] items-center justify-center rounded-xl border-2 border-border bg-card px-2 py-2 text-center text-[13px] font-medium leading-snug tracking-tight text-foreground transition-colors duration-200 hover:border-forest/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[14.5px]"
            >
              {t('editorialHero.audienceOrganisation', 'For organisations')}
            </Link>
          </motion.div>

          <motion.div key={audience} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            <h1
              id="hero-heading"
              className=" font-display text-[40px] leading-[1.06] tracking-tight md:text-[56px] lg:text-[62px]"
              style={{ color: 'hsl(var(--forest))' }}
            >
              <Trans
                t={t}
                i18nKey={isClient ? 'editorialHero.headlineClient' : 'editorialHero.headlineTherapist'}
                components={{ 1: <span className="text-sage" />, 2: <span className="text-sage" />, 3: <span className="text-sage" /> }}
              />
            </h1>
            <p className="mt-6 max-w-[540px] text-[18px] leading-[1.6] md:text-[19px]" style={{ color: 'var(--ll-ink-light)' }}>
              {isClient ? t('editorialHero.sublineClient') : t('editorialHero.sublineTherapist')}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to={isClient ? '/onboarding' : '/auth?mode=signup'}
                onClick={() => { try { localStorage.setItem('theralink_role_intent', audience); } catch { /* optional */ } }}
                className="group inline-flex h-[52px] items-center gap-3 rounded-xl bg-forest px-6 text-[15px] font-medium text-forest-foreground shadow-[0_14px_30px_-14px_hsl(var(--forest)/0.6)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {(isClient ? t('editorialHero.ctaClient') : t('editorialHero.ctaTherapist')).replace(/\s*→$/, '')}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                to={isClient ? '/onboarding?next=%2Ffind-support' : '/auth?mode=signin'}
                onClick={() => { if (isClient) { try { localStorage.setItem('theralink_role_intent', 'client'); } catch { /* optional */ } } }}
                className="inline-flex h-[52px] items-center rounded-xl border bg-card/70 px-6 text-[15px] font-medium backdrop-blur transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                style={{ borderColor: 'var(--ll-border)', color: 'var(--ll-ink)' }}
              >
                {isClient ? t('editorialHero.findProfessionalSupport') : t('editorialHero.signInToAccount')}
              </Link>
            </div>
          </motion.div>

          <motion.ul {...rise(0.32)} className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[13.5px]" style={{ color: 'var(--ll-ink-light)' }}>
            <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-forest" aria-hidden="true" />{t('editorialHero.trustPrivate')}</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-forest" aria-hidden="true" />{t('editorialHero.trustFree')}</li>
            <li className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-forest" aria-hidden="true" />{t('editorialHero.trustAvailable')}</li>
          </motion.ul>
        </div>

        {/* Floating product cards */}
        <div className="relative isolate mx-auto w-full max-w-[560px] p-4 lg:mt-4 lg:h-[560px] lg:p-0">
          <div className="absolute -inset-4 -z-10 overflow-hidden rounded-[32px] lg:hidden" aria-hidden="true">
            <img src={heroForest} alt="" width={1600} height={1200} loading="eager" className="h-full w-full object-cover" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:block">
            <BreathingCard reduce={!!reduce} className="lg:absolute lg:left-0 lg:top-0 lg:w-[280px]" />
            <ResetCard className="lg:absolute lg:right-0 lg:top-14 lg:w-[268px]" />
            <ReflectionCard className="sm:col-span-2 lg:absolute lg:right-4 lg:top-[300px] lg:w-[330px]" />
          </div>
          <p className="mt-4 text-center text-[11.5px] lg:absolute lg:bottom-6 lg:right-6 lg:mt-0 lg:text-right" style={{ color: 'var(--ll-ink-light)' }}>
            {t('concept.previewNoteFeatures', 'Example screens from Theralink.')}
          </p>
        </div>
      </div>
    </section>
  );
}

const glass =
  'rounded-[22px] border border-card/70 bg-card/80 p-5 shadow-[0_30px_60px_-28px_hsl(var(--forest)/0.45)] backdrop-blur-xl';

function BreathingCard({ reduce, className = '' }: { reduce: boolean; className?: string }) {
  const { t } = useTranslation('landing');
  return (
    <div className={`${glass} ${className}`} aria-hidden="true">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <p className="text-[15px] font-medium text-foreground">{t('concept.cardBreathing', 'Breathing exercise')}</p>
        <AudioLines className="h-4 w-4 text-sage" />
      </div>
      <div className="relative mx-auto my-6 flex h-[172px] w-[172px] items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--sage) / 0.28) 0%, hsl(var(--sage) / 0.08) 60%, transparent 72%)' }}
          animate={reduce ? undefined : { scale: [0.86, 1, 0.86] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <span className="absolute inset-3 rounded-full border-[6px] border-sage/30" />
        <motion.span
          className="absolute inset-3 rounded-full border-[6px] border-transparent"
          style={{ borderTopColor: 'hsl(var(--sage))', borderRightColor: 'hsl(var(--sage) / 0.7)' }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <span className="relative text-center text-[15px] text-foreground">
          {t('concept.breatheIn', 'Breathe in')}
          <span className="block text-sm text-muted-foreground">4s</span>
        </span>
      </div>
    </div>
  );
}

function ResetCard({ className = '' }: { className?: string }) {
  const { t } = useTranslation('landing');
  const steps = [t('concept.resetStep1', 'Slow your breathing'), t('concept.resetStep2', 'Name 5 things you can see'), t('concept.resetStep3', 'Choose one small next step')];
  return (
    <div className={`${glass} ${className}`} aria-hidden="true">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-pale text-forest"><Timer className="h-4 w-4" /></span>
        <p className="text-[15px] font-medium text-foreground">{t('concept.cardReset', '60-second reset')}</p>
      </div>
      <ol className="mt-4 space-y-2.5">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2.5 text-[13px] text-foreground">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] ${i === 0 ? 'bg-forest text-forest-foreground' : 'bg-muted text-muted-foreground'}`}>{i + 1}</span>{s}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ReflectionCard({ className = '' }: { className?: string }) {
  const { t } = useTranslation('landing');
  return (
    <div className={`${glass} ${className}`} aria-hidden="true">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <p className="flex items-center gap-2 text-[15px] font-medium text-foreground"><PenLine className="h-4 w-4 text-forest" />{t('concept.cardReflection', 'Between-sessions note')}</p>
        <Lock className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="mt-4 rounded-xl bg-muted/60 p-3 text-[13px] leading-5 text-foreground">{t('concept.cardReflectionText', 'What helped today, and what I want to bring to my next session.')}</p>
      <p className="mt-3 text-[11.5px] text-muted-foreground">{t('concept.cardReflectionNote', 'Private to you. Share only if you choose.')}</p>
    </div>
  );
}
