import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BarChart3, GraduationCap, Briefcase, Lock, HeartHandshake, Users, Sprout } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { LazySection } from '@/components/LazySection';
import heroImg from '@/assets/landing-organisations.jpg';
import valley from '@/assets/home-valley.webp';

const Footer = lazyWithRetry(() => import('@/components/Footer').then(m => ({ default: m.Footer })));
const ease = [0.22, 0.61, 0.36, 1] as const;

export default function OrganisationsLanding() {
  const { t } = useTranslation('landing');
  usePageMeta({
    title: t('organisationsPage.metaTitle', 'Theralink for organisations'),
    description: t('organisationsPage.metaDescription', 'Private, structured mental wellbeing support for universities and workplaces, connected to professional care.'),
  });
  const reduce = useReducedMotion();
  const rise = (d = 0) => reduce ? {} : { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.7, delay: d, ease } };

  const AUDIENCES = [
    { icon: GraduationCap, title: t('organisationsPage.audiences.universities.title', 'Universities'), body: t('organisationsPage.audiences.universities.body', 'Give students private, practical support that is there between appointments and outside office hours.') },
    { icon: Briefcase, title: t('organisationsPage.audiences.workplaces.title', 'Workplaces'), body: t('organisationsPage.audiences.workplaces.body', 'Offer teams therapeutic tools, guided programmes and a clear route to professional care.') },
    { icon: Lock, title: t('organisationsPage.audiences.private.title', 'Private by design'), body: t('organisationsPage.audiences.private.body', 'Leaders see anonymised, aggregate wellbeing trends only. Never individual entries.') },
  ];
  const FEATURES = [
    { icon: BarChart3, title: t('organisationsPage.features.trends.title', 'Aggregate wellbeing trends'), body: t('organisationsPage.features.trends.body', 'See how your community is doing overall, with small groups hidden to protect identity.') },
    { icon: HeartHandshake, title: t('organisationsPage.features.care.title', 'Connected to real care'), body: t('organisationsPage.features.care.body', 'Members can move from self-help tools to a licensed therapist when they need more.') },
    { icon: Users, title: t('organisationsPage.features.seats.title', 'Simple seat management'), body: t('organisationsPage.features.seats.body', 'Invite members with a code, organise departments and track seats in one place.') },
    { icon: Sprout, title: t('organisationsPage.features.tools.title', 'Tools for every day'), body: t('organisationsPage.features.tools.body', 'Guided Right Now exercises, check-ins, programmes and a private journal.') },
  ];
  const STEPS = [
    { n: '01', title: t('organisationsPage.steps.step1.title', 'Set up your organisation'), body: t('organisationsPage.steps.step1.body', 'Create your workspace and choose how many seats you need.') },
    { n: '02', title: t('organisationsPage.steps.step2.title', 'Invite your people'), body: t('organisationsPage.steps.step2.body', 'Share an invite code. Members join privately with their own account.') },
    { n: '03', title: t('organisationsPage.steps.step3.title', 'Support, with privacy'), body: t('organisationsPage.steps.step3.body', 'Members use Theralink freely. You see only anonymised, combined trends.') },
  ];

  return (
    <div className="landing-theme flex min-h-screen flex-col">
      <nav className="sticky top-0 z-50 flex h-16 items-center justify-between border-b px-6 backdrop-blur-md md:px-12" style={{ background: 'color-mix(in srgb, var(--ll-cream) 88%, transparent)', borderColor: 'var(--ll-border)' }}>
        <div className="flex items-center gap-3">
        <Link to="/" aria-label={t('organisationsPage.back', 'Back')} className="inline-flex h-9 w-9 items-center justify-center rounded-full border" style={{ borderColor: 'var(--ll-border)', color: 'var(--ll-ink-light)' }}><span aria-hidden="true">←</span></Link>
        <Link to="/" className="flex items-center gap-2.5 font-display text-[24px] tracking-tight" style={{ color: 'hsl(var(--forest))' }}>
          <TheralinkLogo size="sm" className="h-8" />Theralink
        </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/" className="hidden h-10 items-center rounded-full px-4 text-[14px] sm:inline-flex" style={{ color: 'var(--ll-ink-light)' }}>{t('organisationsPage.navForIndividuals', 'For individuals & therapists')}</Link>
          <Link to="/enterprise/setup" className="inline-flex h-10 items-center rounded-full bg-forest px-5 text-[14px] font-medium text-forest-foreground">{t('organisationsPage.navGetStarted', 'Get started')}</Link>
        </div>
      </nav>

      <main className="flex-1">
        <section className="relative overflow-hidden" aria-labelledby="org-hero">
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] lg:block" aria-hidden="true">
            <motion.img src={heroImg} alt="" width={1600} height={1104} fetchPriority="high" className="h-full w-full object-cover"
              initial={reduce ? false : { scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease }}
              style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 30%)', maskImage: 'linear-gradient(to right, transparent 0%, #000 30%)' }} />
          </div>
          <div className="relative mx-auto max-w-[1280px] px-6 pb-20 pt-14 md:px-12 md:pt-24 lg:pb-28">
            <motion.div {...rise()} className="max-w-[600px]">
              <p className="text-[12px] font-medium uppercase tracking-[0.2em]" style={{ color: 'var(--ll-ink-light)' }}>{t('organisationsPage.eyebrow', 'For organisations')}</p>
              <h1 id="org-hero" className="mt-5 font-display text-[42px] leading-[1.05] tracking-tight md:text-[60px]" style={{ color: 'hsl(var(--forest))' }}>
                {t('organisationsPage.heading', 'Structured wellbeing support for your whole community.')}
              </h1>
              <p className="mt-6 text-[18px] leading-[1.6]" style={{ color: 'var(--ll-ink-light)' }}>
                {t('organisationsPage.subheading', 'Theralink helps universities and businesses provide continuous, accessible mental wellbeing support, connected to professional care when it is needed.')}
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to="/enterprise/setup" className="group inline-flex h-[52px] items-center gap-3 rounded-xl bg-forest px-6 text-[15px] font-medium text-forest-foreground shadow-[0_14px_30px_-14px_hsl(var(--forest)/0.6)] transition-transform hover:-translate-y-0.5">
                  {t('organisationsPage.ctaPrimary', 'Set up your organisation')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <Link to="/auth?mode=signup&redirect=%2Fenterprise%2Fsetup%3Fjoin%3D1" className="inline-flex h-[52px] items-center rounded-xl border bg-card/70 px-6 text-[15px] font-medium" style={{ borderColor: 'var(--ll-border)', color: 'var(--ll-ink)' }}>{t('organisationsPage.ctaJoin', 'Join with an invite code')}</Link>
              </div>
            </motion.div>
            <img src={heroImg} alt="" className="mt-10 h-64 w-full rounded-[22px] object-cover lg:hidden" />
          </div>
        </section>

        <section className="px-6 py-20 md:px-12" style={{ background: 'var(--ll-cream)' }}>
          <div className="mx-auto grid max-w-[1200px] gap-5 md:grid-cols-3">
            {AUDIENCES.map((a, i) => (
              <motion.div key={a.title} {...rise(i * 0.08)} className="rounded-[20px] border bg-card p-7 transition-transform duration-300 hover:-translate-y-1" style={{ borderColor: 'var(--ll-border)' }}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-pale text-forest"><a.icon className="h-5 w-5" aria-hidden="true" /></span>
                <h2 className="mt-5 text-[18px] font-semibold" style={{ color: 'var(--ll-ink)' }}>{a.title}</h2>
                <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: 'var(--ll-ink-light)' }}>{a.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="px-6 py-20 md:px-12">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-2">
            <motion.img {...rise()} src={valley} alt="" loading="lazy" className="h-[420px] w-full rounded-[24px] object-cover" />
            <div>
              <motion.h2 {...rise()} className="font-display text-[32px] leading-[1.12] md:text-[44px]" style={{ color: 'hsl(var(--forest))' }}>{t('organisationsPage.featuresHeading', 'Everything your people need, in one private place')}</motion.h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {FEATURES.map((f, i) => (
                  <motion.div key={f.title} {...rise(i * 0.06)}>
                    <f.icon className="h-5 w-5 text-forest" aria-hidden="true" />
                    <h3 className="mt-3 text-[16px] font-semibold" style={{ color: 'var(--ll-ink)' }}>{f.title}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: 'var(--ll-ink-light)' }}>{f.body}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-20 md:px-12" style={{ background: 'var(--ll-cream)' }}>
          <div className="mx-auto max-w-[1200px]">
            <motion.h2 {...rise()} className="text-center font-display text-[32px] md:text-[44px]" style={{ color: 'hsl(var(--forest))' }}>{t('organisationsPage.howItWorksHeading', 'How it works')}</motion.h2>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <motion.div key={s.n} {...rise(i * 0.1)} className="rounded-[20px] border bg-card p-7" style={{ borderColor: 'var(--ll-border)' }}>
                  <p className="font-display text-[34px] text-sage">{s.n}</p>
                  <h3 className="mt-3 text-[17px] font-semibold" style={{ color: 'var(--ll-ink)' }}>{s.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed" style={{ color: 'var(--ll-ink-light)' }}>{s.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-20 md:px-12">
          <motion.div {...rise()} className="mx-auto max-w-[1100px] rounded-[28px] bg-forest px-8 py-16 text-center text-forest-foreground md:px-16">
            <h2 className="font-display text-[32px] leading-tight md:text-[44px]">{t('organisationsPage.finalHeading', 'Bring Theralink to your organisation')}</h2>
            <p className="mx-auto mt-4 max-w-[560px] text-[16px] opacity-85">{t('organisationsPage.finalBody', 'Theralink is not an emergency service. Members are always shown local urgent-help routes.')}</p>
            <Link to="/enterprise/setup" className="mt-8 inline-flex h-[52px] items-center gap-2 rounded-xl bg-card px-7 text-[15px] font-medium text-forest">{t('organisationsPage.ctaPrimary', 'Set up your organisation')} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </motion.div>
        </section>
      </main>
      <LazySection minHeight={240} rootMargin="400px 0px"><Footer /></LazySection>
    </div>
  );
}
