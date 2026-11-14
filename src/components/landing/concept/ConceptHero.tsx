import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, AudioLines, CalendarDays, ChevronRight, Lock, ShieldCheck, Smile, Sparkles, Video } from 'lucide-react';
import heroForest from '@/assets/landing-hero-forest.webp';
import sessionPortrait from '@/assets/landing-session-portrait.webp';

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
          {/* Audience selector — same two tabs as before */}
          <motion.div
            {...rise(0)}
            className="mb-8 grid h-14 w-full max-w-[620px] grid-cols-3 gap-1 rounded-full border bg-card p-1 md:h-16"
            style={{ borderColor: 'hsl(var(--sage))' }}
            role="tablist"
            aria-label={t('editorialHero.audienceAriaLabel')}
          >
            {(['therapist', 'client'] as const).map((a) => (
              <button
                key={a}
                type="button"
                role="tab"
                aria-selected={audience === a}
                aria-pressed={audience === a}
                onClick={() => onAudienceChange(a)}
                className={`h-full rounded-full px-2 text-[14px] font-medium leading-[1.15] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-4 md:text-[15px] ${audience === a ? 'bg-forest text-forest-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {a === 'client' ? t('editorialHero.audienceClient') : t('editorialHero.audienceTherapist')}
              </button>
            ))}
            <Link
              to="/organisations"
              role="tab"
              aria-selected={false}
              className="flex h-full items-center justify-center rounded-full px-2 text-center text-[14px] font-medium leading-[1.15] text-muted-foreground transition-all duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-4 md:text-[15px]"
            >
              {t('editorialHero.audienceOrganisation', 'For organisations')}
            </Link>
          </motion.div>

          <motion.div key={audience} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            <p className="text-[13px] font-medium tracking-tight" style={{ color: 'var(--ll-ink-light)' }}>
              {t('editorialHero.sectionHeading')}
            </p>
            <h1
              id="hero-heading"
              className="mt-4 font-display text-[40px] leading-[1.06] tracking-tight md:text-[56px] lg:text-[62px]"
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
        <div className="relative mx-auto w-full max-w-[560px] lg:mt-4 lg:h-[560px]">
          <div className="absolute inset-0 -z-10 rounded-[40px] lg:hidden" style={{ background: 'linear-gradient(160deg, hsl(var(--sage-pale)), transparent)' }} aria-hidden="true" />
          <div className="grid gap-4 sm:grid-cols-2 lg:block">
            <BreathingCard reduce={!!reduce} className="lg:absolute lg:left-0 lg:top-0 lg:w-[280px]" />
            <CheckInCard className="lg:absolute lg:right-0 lg:top-14 lg:w-[268px]" />
            <SessionCard className="sm:col-span-2 lg:absolute lg:right-4 lg:top-[300px] lg:w-[330px]" />
          </div>
          <p className="mt-4 text-center text-[11.5px] lg:absolute lg:bottom-6 lg:right-6 lg:mt-0 lg:text-right" style={{ color: 'var(--ll-ink-light)' }}>
            {t('concept.previewNote', 'Example screens for illustration. Not a real person or booking.')}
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

function CheckInCard({ className = '' }: { className?: string }) {
  const { t } = useTranslation('landing');
  const faces = ['bg-forest text-forest-foreground', 'bg-sage/30 text-forest', 'bg-muted text-muted-foreground', 'bg-muted text-muted-foreground', 'bg-muted text-muted-foreground'];
  return (
    <div className={`${glass} ${className}`} aria-hidden="true">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-pale text-forest"><Smile className="h-4 w-4" /></span>
        <p className="text-[15px] font-medium text-foreground">{t('concept.cardCheckIn', 'Daily check-in')}</p>
      </div>
      <p className="mt-4 text-[14px] font-medium text-foreground">{t('concept.cardCheckInQ', 'How are you feeling today?')}</p>
      <div className="mt-4 flex justify-between">
        {faces.map((cls, i) => (
          <span key={i} className={`flex h-9 w-9 items-center justify-center rounded-full ${cls}`}>
            <Smile className={`h-4 w-4 ${i > 2 ? 'rotate-180' : ''}`} />
          </span>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10.5px] text-muted-foreground">
        <span>{t('concept.muchBetter', 'Much better')}</span>
        <span>{t('concept.muchHarder', 'Much harder')}</span>
      </div>
    </div>
  );
}

function SessionCard({ className = '' }: { className?: string }) {
  const { t } = useTranslation('landing');
  return (
    <div className={`${glass} ${className}`} aria-hidden="true">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <p className="flex items-center gap-2 text-[15px] font-medium text-foreground"><CalendarDays className="h-4 w-4 text-forest" />{t('concept.cardSession', 'Upcoming session')}</p>
        <span className="text-[11px] text-muted-foreground underline">{t('concept.viewAll', 'View all')}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <img src={sessionPortrait} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-full object-cover" />
        <div className="min-w-0 flex-1 text-[13px] leading-5">
          <p className="font-medium text-foreground">{t('concept.cardSessionWho', 'Your therapist')}</p>
          <p className="text-muted-foreground">{t('concept.cardSessionWhen', 'Thursday · 10:00 AM')}</p>
          <p className="text-muted-foreground">{t('concept.cardSessionHow', 'Video session')}</p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <span className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-forest text-[13px] font-medium text-forest-foreground"><Video className="h-4 w-4" />{t('concept.join', 'Join session')}</span>
        <span className="flex h-10 items-center justify-center rounded-lg border border-border text-[13px] text-foreground">{t('concept.reschedule', 'Reschedule')}</span>
      </div>
    </div>
  );
}
