import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight, BarChart3, Briefcase, Check, ChevronRight, GraduationCap, HeartHandshake,
  LifeBuoy, ShieldCheck, Stethoscope, Users,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { LazySection } from '@/components/LazySection';
import heroImg from '@/assets/landing-organisations.jpg';
import valley from '@/assets/home-valley.webp';

const Footer = lazyWithRetry(() => import('@/components/Footer').then(m => ({ default: m.Footer })), { firstScreenTextOnly: true });

const SETUP = '/enterprise/setup';
const JOIN = '/auth?mode=signup&redirect=%2Fenterprise%2Fsetup%3Fjoin%3D1';

function SectionHead({ id, label, title, accent }: { id: string; label: string; title: string; accent: string }) {
  return (
    <>
      <p className="mx-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <h2 id={id} className="mx-1 mt-1.5 font-display text-[28px] leading-tight text-foreground md:text-[38px]">
        {title} <em className="font-light italic">{accent}</em>
      </h2>
    </>
  );
}

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </span>
  );
}

export default function OrganisationsLanding() {
  const { t } = useTranslation('landing');
  usePageMeta({
    title: t('organisationsPage.metaTitle', 'Theralink for organisations'),
    description: t('organisationsPage.metaDescription', 'Private, structured mental wellbeing support for universities and workplaces, connected to professional care.'),
  });
  const k = (key: string, fallback: string) => t(`organisationsPage.v2.${key}`, fallback);

  const WHO: { icon: LucideIcon; label: string }[] = [
    { icon: GraduationCap, label: k('whoUniversities', 'Universities') },
    { icon: Briefcase, label: k('whoWorkplaces', 'Workplaces') },
    { icon: Stethoscope, label: k('whoPublic', 'NHS and public sector') },
  ];
  const GET: { icon: LucideIcon; title: string; body: string }[] = [
    { icon: LifeBuoy, title: k('getMomentTitle', 'Help in the moment'), body: k('getMomentBody', 'Guided steps for the hardest minutes.') },
    { icon: BarChart3, title: k('getTrendsTitle', 'Team trends'), body: k('getTrendsBody', 'Totals only. Small groups hidden.') },
    { icon: HeartHandshake, title: k('getCareTitle', 'Real care'), body: k('getCareBody', 'A route to a licensed therapist.') },
    { icon: Users, title: k('getSeatsTitle', 'Simple seats'), body: k('getSeatsBody', 'Invite with a code. Add seats any time.') },
  ];
  const STEPS = [
    { title: k('step1Title', 'Set up'), body: k('step1Body', 'Name, type and seats. About 2 minutes.') },
    { title: k('step2Title', 'Invite your people'), body: k('step2Body', 'Share one code. Each person joins privately.') },
    { title: k('step3Title', 'See what helps'), body: k('step3Body', 'Team trends each week, never individual entries.') },
  ];
  const PRIVACY = [
    k('privacy1', 'Leaders see totals only, never entries'),
    k('privacy2', 'Encrypted. Never used to train AI.'),
    k('privacy3', 'Data processing agreement and DPIA ready'),
  ];

  return (
    <div className="landing-theme flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        {/* Hero */}
        <section aria-labelledby="org-hero" className="on-photo on-dark relative isolate overflow-hidden text-background">
          <img src={heroImg} alt="" width={1600} height={1104} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-foreground/35 via-foreground/55 to-forest" />
          <div className="mx-auto flex min-h-[600px] max-w-[1100px] flex-col px-5 pb-8 pt-4 md:min-h-[680px] md:px-10">
            <nav className="flex items-center justify-between" aria-label={k('navLabel', 'Main')}>
              <Link to="/" className="font-display text-[22px] tracking-tight text-background">Theralink</Link>
              <Link to="/auth" className="inline-flex h-9 items-center rounded-full bg-background px-4 text-[13.5px] font-semibold text-forest">{k('signIn', 'Sign in')}</Link>
            </nav>
            <div className="mt-auto max-w-[620px]">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-background/85">{t('organisationsPage.eyebrow', 'For organisations')}</p>
              <h1 id="org-hero" className="mt-2 font-display text-[34px] leading-[1.08] md:text-[56px]">
                {k('headingA', 'Wellbeing support your people')} <em className="font-light italic">{k('headingB', 'will actually use.')}</em>
              </h1>
              <p className="mt-3 text-[15.5px] leading-relaxed text-background/90 md:text-[17px]">
                {k('sub', "Quick help for hard moments, daily tools and a route to real care. You see team trends, never anyone's entries.")}
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <Link to={SETUP} className="inline-flex h-12 items-center justify-center rounded-full bg-background px-6 text-[15px] font-semibold text-forest">{t('organisationsPage.ctaPrimary', 'Set up your organisation')}</Link>
                <Link to={JOIN} className="inline-flex h-12 items-center justify-center rounded-full border border-background/50 px-6 text-[15px] font-semibold text-background">{k('ctaJoin', 'I have an invite code')}</Link>
              </div>
              <p className="mt-3 text-center text-[12.5px] text-background/85 sm:text-left">{k('trust', 'Ready in minutes · From £99 a month · Cancel any time')}</p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1100px] px-4 md:px-10">
          {/* Who it's for */}
          <section aria-labelledby="org-who" className="mt-10">
            <SectionHead id="org-who" label={k('whoLabel', "Who it's for")} title={k('whoTitle', 'Built for')} accent={k('whoAccent', 'your community')} />
            <ul className="mt-4 grid grid-cols-3 gap-2.5 md:gap-4">
              {WHO.map(({ icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-2 rounded-[18px] border border-border/70 bg-card px-2 py-4 text-center text-[13.5px] font-semibold md:py-6 md:text-[15px]">
                  <IconTile icon={icon} />
                  {label}
                </li>
              ))}
            </ul>
          </section>

          {/* What you get */}
          <section aria-labelledby="org-get" className="mt-10">
            <SectionHead id="org-get" label={k('getLabel', 'What you get')} title={k('getTitle', 'Everything in')} accent={k('getAccent', 'one private place')} />
            <ul className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
              {GET.map(({ icon, title, body }) => (
                <li key={title} className="rounded-[20px] border border-border/70 bg-card p-4">
                  <IconTile icon={icon} />
                  <h3 className="mt-3 text-[15px] font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-6">
            {/* How it works */}
            <section aria-labelledby="org-how">
              <SectionHead id="org-how" label={k('howLabel', 'How it works')} title={k('howTitle', 'Live')} accent={k('howAccent', 'today')} />
              <ol className="mt-4 divide-y divide-border/60 rounded-[20px] border border-border/70 bg-card px-4">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-3 py-3.5">
                    <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-forest text-[13px] font-bold text-forest-foreground">{i + 1}</span>
                    <span>
                      <span className="block text-[15px] font-semibold">{s.title}</span>
                      <span className="block text-[13px] text-muted-foreground">{s.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Pricing */}
            <section aria-labelledby="org-price">
              <p className="mx-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{k('priceLabel', 'Pricing')}</p>
              <div className="mt-4 rounded-[22px] border border-border/70 bg-card p-5">
                <h2 id="org-price" className="font-display text-[32px] leading-none text-foreground">
                  £99 <span className="font-sans text-[14px] text-muted-foreground">{k('priceUnit', 'a month for 10 people')}</span>
                </h2>
                <p className="mt-2 text-[13.5px] text-muted-foreground">{k('priceMore', 'Up to 250 people from £5.20 each. Larger teams £5.50 each.')}</p>
                <Link to={SETUP} className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-forest hover:underline">
                  {k('seePlans', 'See all plans')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>

          {/* Privacy */}
          <section aria-labelledby="org-privacy" className="mt-10">
            <p className="mx-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{k('privacyLabel', 'Privacy')}</p>
            <div className="on-dark mt-4 rounded-[24px] bg-forest p-5 text-forest-foreground md:p-8">
              <h2 id="org-privacy" className="font-display text-[26px] leading-tight md:text-[34px]">
                {k('privacyTitle', 'Their wellbeing stays')} <em className="font-light italic">{k('privacyAccent', 'theirs.')}</em>
              </h2>
              <ul className="mt-3 divide-y divide-forest-foreground/15">
                {PRIVACY.map((line) => (
                  <li key={line} className="flex gap-2.5 py-2.5 text-[14.5px]">
                    <Check className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />{line}
                  </li>
                ))}
              </ul>
              <Link to="/security-privacy" className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-forest-foreground/90 hover:underline">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {k('privacyLink', 'Security and privacy overview')}
              </Link>
            </div>
          </section>
        </div>

        {/* Closing */}
        <section aria-labelledby="org-final" className="on-dark relative isolate mx-4 my-10 overflow-hidden rounded-[24px] px-5 py-8 text-center text-background md:mx-auto md:max-w-[1020px] md:py-12">
          <img src={valley} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-forest/70" />
          <h2 id="org-final" className="font-display text-[26px] leading-tight md:text-[36px]">
            {k('finalA', 'Bring Theralink to')} <em className="font-light italic">{k('finalB', 'your organisation')}</em>
          </h2>
          <Link to={SETUP} className="mx-auto mt-5 inline-flex h-12 w-full max-w-sm items-center justify-center gap-2 rounded-full bg-background px-6 text-[15px] font-semibold text-forest">
            {t('organisationsPage.ctaPrimary', 'Set up your organisation')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mx-auto mt-3 max-w-[460px] text-[12.5px] text-background/85">{k('notEmergency', 'Theralink is not an emergency service. Members always see local crisis lines.')}</p>
        </section>
      </main>
      <LazySection minHeight={240} rootMargin="400px 0px"><Footer /></LazySection>
    </div>
  );
}
