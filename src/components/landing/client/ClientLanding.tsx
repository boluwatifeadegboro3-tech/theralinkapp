import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, ChevronRight, LifeBuoy, TrendingUp, Users, Wind } from 'lucide-react';
import heroForest from '@/assets/landing-hero-forest.webp';
import anxiety from '@/assets/topic-anxiety.webp';
import sleep from '@/assets/topic-sleep.webp';
import lowMood from '@/assets/topic-low-mood.webp';
import stress from '@/assets/topic-burnout.webp';

type Audience = 'therapist' | 'client';

const setIntent = (a: Audience) => {
  try { localStorage.setItem('theralink_role_intent', a); } catch { /* optional */ }
};

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[30px] leading-[1.12] tracking-tight text-foreground md:text-[38px]">
      {children}
    </h2>
  );
}

/**
 * The client landing page: a direct first screen (headline, one line, Start free),
 * then short one-line sections for people who scroll. Detail lives on linked pages.
 */
export function ClientLanding({ onAudienceChange }: { onAudienceChange: (a: Audience) => void }) {
  const { t } = useTranslation('landing');

  const tiles = [
    { id: 'anxiety', img: anxiety, label: t('clientLanding.tileAnxiety', 'Anxiety'), to: '/reset' },
    { id: 'sleep', img: sleep, label: t('clientLanding.tileSleep', 'Sleep'), to: '/onboarding' },
    { id: 'lowMood', img: lowMood, label: t('clientLanding.tileLowMood', 'Low mood'), to: '/onboarding' },
    { id: 'stress', img: stress, label: t('clientLanding.tileStress', 'Stress'), to: '/onboarding' },
  ];
  const features = [
    { icon: Wind, title: t('clientLanding.f1Title', 'Help in two minutes'), body: t('clientLanding.f1Body', 'Guided steps for the hardest moments.') },
    { icon: BookOpen, title: t('clientLanding.f2Title', 'Skills that last'), body: t('clientLanding.f2Body', 'CBT, ACT and DBT in small pieces.') },
    { icon: TrendingUp, title: t('clientLanding.f3Title', 'Learn what works'), body: t('clientLanding.f3Body', 'See what actually helps you.') },
    { icon: Users, title: t('clientLanding.f4Title', 'People, when you need them'), body: t('clientLanding.f4Body', 'A therapist, only if you want one.') },
  ];
  const steps = [
    { title: t('clientLanding.s1Title', 'Check in'), body: t('clientLanding.s1Body', '30 seconds. No right answers.') },
    { title: t('clientLanding.s2Title', 'Do one small step'), body: t('clientLanding.s2Body', 'Chosen for how today feels.') },
    { title: t('clientLanding.s3Title', 'Notice the change'), body: t('clientLanding.s3Body', 'Week by week, in your own words.') },
  ];
  const privacy = [
    t('clientLanding.p1', 'Encrypted. Never used to train AI.'),
    t('clientLanding.p2', 'You choose who sees it.'),
    t('clientLanding.p3', 'Delete it any time.'),
  ];
  const audiences: { key: string; label: string; active?: boolean; onClick?: () => void; to?: string }[] = [
    { key: 'client', label: t('clientLanding.forMe', 'For me'), active: true },
    { key: 'therapist', label: t('clientLanding.forTherapists', "I'm a therapist"), onClick: () => onAudienceChange('therapist') },
    { key: 'org', label: t('clientLanding.forOrganisations', 'For organisations'), to: '/organisations' },
  ];
  const pill = 'inline-flex h-10 items-center rounded-full border px-4 text-[13.5px] font-semibold transition-colors';

  return (
    // A wrapper (not a fragment) so the app-wide 'fill the width' rule for main > div skips these bounded sections.
    <div>
      {/* First screen: what it is, and one clear action. */}
      <section aria-labelledby="landing-title" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white md:min-h-[620px] lg:min-h-[680px]">
        <img src={heroForest} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.08)_35%,rgba(10,30,22,.85))]" />
        <div className="mx-auto w-full max-w-6xl px-4 pt-5 md:px-8">
          <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/85">{t('clientLanding.chooseOne', 'Choose one to start')}</p>
          <div role="group" aria-label={t('clientLanding.chooseOne', 'Choose one to start')} className="mt-2 flex flex-wrap gap-1.5">
            {audiences.map((a) => a.to ? (
              <Link key={a.key} to={a.to} className={`${pill} border-white/45 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25`}>{a.label}</Link>
            ) : (
              <button
                key={a.key}
                type="button"
                aria-pressed={!!a.active}
                onClick={a.onClick}
                className={`${pill} ${a.active ? 'border-white bg-white text-forest' : 'border-white/45 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25'}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-auto w-full max-w-6xl px-4 pb-8 md:px-8 md:pb-12">
          <div className="max-w-[580px]">
            <h1 id="landing-title" className="font-display text-[40px] leading-[1.06] tracking-tight md:text-[54px] lg:text-[64px]">
              {t('clientLanding.title1', 'Mental wellbeing support,')} <span className="italic font-light text-white">{t('clientLanding.title2', 'always within reach.')}</span>
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-white/90 md:text-[17px]">
              {t('clientLanding.subtitle', "For the 2am spiral, the Sunday dread, and the days you can't name. Help in two minutes, and skills that stay with you.")}
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Link to="/onboarding" onClick={() => setIntent('client')} className="inline-flex h-[54px] items-center justify-center rounded-full bg-white px-7 text-base font-semibold text-forest hover:bg-white/90">
                {t('clientLanding.startFree', 'Start free')}
              </Link>
              <a href="#how-it-works" className="inline-flex h-[50px] items-center justify-center rounded-full border border-white/60 px-6 text-[15px] font-semibold text-white hover:bg-white/10 sm:h-[54px]">
                {t('clientLanding.howItWorks', 'How it works')}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <section aria-labelledby="landing-mind" className="pt-10 md:pt-14">
          <Heading id="landing-mind">{t('clientLanding.mind1', "Whatever you're")} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.mind2', 'carrying.')}</span></Heading>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {tiles.map((tile) => (
              <li key={tile.id}>
                <Link to={tile.to} onClick={() => setIntent('client')} className="group relative block h-[190px] overflow-hidden rounded-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-[240px] lg:h-[300px]">
                  <img src={tile.img} alt="" width={600} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-[rgba(10,30,22,.8)]" />
                  <span className="absolute bottom-3.5 left-3.5 font-display text-[20px] text-white">{tile.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="landing-get" className="pt-10 md:pt-14">
          <Heading id="landing-get">{t('clientLanding.get1', 'Built for real life,')} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.get2', 'not perfect days.')}</span></Heading>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[20px] border border-border/70 bg-card p-4 md:p-5">
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-[17px] w-[17px]" /></span>
                <h3 className="mt-2.5 font-sans text-[15px] font-semibold text-foreground">{title}</h3>
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
          <Link to="/get-help" className="mt-2.5 flex items-center gap-2.5 rounded-[18px] border border-border/70 bg-card px-4 py-3 text-[14px] text-foreground hover:bg-muted/40">
            <LifeBuoy className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            <span><strong className="font-semibold">{t('clientLanding.crisisLead', 'Need help now?')}</strong> {t('clientLanding.crisisLink', 'Get crisis support')}</span>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </section>

        <section id="how-it-works" aria-labelledby="landing-how" className="scroll-mt-20 pt-10 md:pt-14">
          <Heading id="landing-how">{t('clientLanding.how1', 'Steadier in')} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.how2', 'three steps.')}</span></Heading>
          <ol className="mt-5 grid gap-2.5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-3.5 rounded-[20px] border border-border/70 bg-card p-4 md:flex-col md:gap-1.5 md:p-5">
                <span className="w-7 font-display text-[26px] leading-none text-primary" aria-hidden="true">{i + 1}</span>
                <span>
                  <span className="block text-[16px] font-semibold text-foreground">{s.title}</span>
                  <span className="block text-[14px] text-muted-foreground">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section aria-labelledby="landing-privacy" className="mt-10 bg-[#24221e] py-9 text-[#f3efe7] md:mt-14 md:py-12">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <h2 id="landing-privacy" className="font-display text-[30px] leading-[1.12] tracking-tight md:text-[38px]">
            {t('clientLanding.private1', 'Your thoughts are yours.')} <span className="italic font-light text-[#d6b378]">{t('clientLanding.private2', 'Full stop.')}</span>
          </h2>
          <ol className="mt-4 grid gap-3 text-[15px] md:grid-cols-3">
            {privacy.map((p, i) => (
              <li key={p} className="flex gap-2.5"><span className="shrink-0 text-[#d6b378]" aria-hidden="true">0{i + 1}</span>{p}</li>
            ))}
          </ol>
          <Link to="/trust" className="mt-4 inline-block text-[14px] text-[#d6b378] underline underline-offset-4">{t('clientLanding.protect', 'How we protect you')} →</Link>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <ul className="grid grid-cols-2 gap-2.5 pt-7">
          {[
            { title: t('clientLanding.therapistsTitle', 'For therapists'), body: t('clientLanding.therapistsBody', 'See how clients are doing between sessions.'), to: '/become-therapist' },
            { title: t('clientLanding.orgsTitle', 'For organisations'), body: t('clientLanding.orgsBody', 'Real support for staff and students.'), to: '/organisations' },
          ].map((c) => (
            <li key={c.to}>
              <Link to={c.to} className="block h-full rounded-[20px] border border-border/70 bg-card p-4 hover:bg-muted/30 md:p-5">
                <span className="block font-display text-[19px] text-foreground">{c.title}</span>
                <span className="mt-1 block text-[13px] text-muted-foreground">{c.body}</span>
                <span className="mt-2.5 block text-[13.5px] font-semibold text-forest">{t('clientLanding.seeMore', 'See more')} →</span>
              </Link>
            </li>
          ))}
        </ul>

        <section aria-labelledby="landing-end" className="my-7 rounded-[26px] bg-forest px-5 py-7 text-center text-forest-foreground md:my-10 md:py-10">
          <h2 id="landing-end" className="font-display text-[28px] leading-tight md:text-[34px]">{t('clientLanding.endTitle', "You don't have to")} <span className="italic font-light text-white/80">{t('clientLanding.endTitle2', 'carry it alone.')}</span></h2>
          <Link to="/onboarding" onClick={() => setIntent('client')} className="mx-auto mt-4 flex h-[54px] max-w-[340px] items-center justify-center rounded-full bg-white text-base font-semibold text-forest hover:bg-white/90">
            {t('clientLanding.startFree', 'Start free')}
          </Link>
          <p className="mt-2.5 text-[13px] opacity-75">{t('clientLanding.endNote', 'Free · No card')}</p>
        </section>
      </div>
    </div>
  );
}
