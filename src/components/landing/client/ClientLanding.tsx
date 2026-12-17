import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Check, ChevronRight, LifeBuoy, MessagesSquare, Timer, TrendingUp, Users, Wind, Footprints } from 'lucide-react';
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
  const whatItIs = [
    { icon: Timer, when: t('clientLanding.w1When', 'In a hard moment'), title: t('clientLanding.w1Title', 'Help that takes two minutes'), body: t('clientLanding.w1Short', 'Practical steps for panic, spiralling thoughts, anger or a sleepless night.') },
    { icon: Footprints, when: t('clientLanding.w2When', 'Day to day'), title: t('clientLanding.w2Title', 'One small step, chosen for today'), body: t('clientLanding.w2Short', 'A 30-second check-in and one step built around what you want help with.') },
    { icon: MessagesSquare, when: t('clientLanding.w3When', 'With your therapist'), title: t('clientLanding.w3Title', 'Stay connected between sessions'), body: t('clientLanding.w3Short', 'They send practices and see only what you choose to share.') },
  ];
  const freeIncludes = [
    t('clientLanding.free1', 'Moments for hard moments'),
    t('clientLanding.free2', 'Toolkit, Library and programmes'),
    t('clientLanding.free3', 'Check-ins and your progress'),
    t('clientLanding.free4', 'Working with your therapist'),
    t('clientLanding.free5', 'Thera, 100 replies a day'),
  ];
  const steps = [
    { title: t('clientLanding.hw1Title', 'Tell it what is going on'), body: t('clientLanding.hw1Body', 'Choose what you are dealing with, from a breakup to burnout, or write it in your own words. Everything after this is built around it.') },
    { title: t('clientLanding.hw2Title', 'Get help the moment it hits'), body: t('clientLanding.hw2Body', 'Panic, spiralling thoughts, anger, heartbreak, a night you cannot sleep. Open a two-minute Moment and follow the steps.') },
    { title: t('clientLanding.hw3Title', 'Do one practical thing a day'), body: t('clientLanding.hw3Body', 'Today\'s focus gives you one practical step for what you are dealing with. About five minutes.') },
    { title: t('clientLanding.hw4Title', 'Talk it through with Thera'), body: t('clientLanding.hw4Body', 'Thera is the AI companion that knows what you chose. It helps you work out what to say, what to do next and which exercise fits.') },
    { title: t('clientLanding.hw5Title', 'See what is actually helping'), body: t('clientLanding.hw5Body', 'A 30-second check-in. Over the weeks you see what lifts you and what sets things off, in your own words.') },
    { title: t('clientLanding.hw6Title', 'Bring your therapist in'), body: t('clientLanding.hw6Body', 'If you have one, invite them. They see what you choose to share, send you practices and start each session where you really are.') },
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
  // One row on every phone: the three choices sit side by side and never wrap.
  const pill = 'inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-3 text-[12.5px] font-semibold transition-colors min-[400px]:px-4 min-[400px]:text-[13.5px]';

  return (
    // A wrapper (not a fragment) so the app-wide 'fill the width' rule for main > div skips these bounded sections.
    <div>
      {/* First screen: what it is, and one clear action. */}
      <section aria-labelledby="landing-title" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white md:min-h-[620px] lg:min-h-[680px]">
        <img src={heroForest} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.08)_35%,rgba(10,30,22,.85))]" />
        <div className="mx-auto w-full max-w-6xl px-5 pt-6 md:px-8">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">{t('clientLanding.chooseOne', 'Choose one to start')}</p>
          <div role="group" aria-label={t('clientLanding.chooseOne', 'Choose one to start')} className="mt-3 flex flex-nowrap gap-1.5 min-[400px]:gap-2">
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
        <div className="mx-auto mt-auto w-full max-w-6xl px-5 pb-10 pt-10 md:px-8 md:pb-16">
          <div className="max-w-[580px]">
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-white/90">{t('clientLanding.eyebrow', 'A free, private mental wellbeing app')}</p>
            <h1 id="landing-title" className="font-display text-[40px] leading-[1.06] tracking-tight md:text-[54px] lg:text-[64px]">
              {t('clientLanding.title1', 'Mental wellbeing support,')} <span className="italic font-light text-white">{t('clientLanding.title2', 'always within reach.')}</span>
            </h1>
            <p className="mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-white/95 md:text-[18px]">
              {t('clientLanding.subtitleClear', 'Theralink helps you look after your mind: two-minute help when a moment is hard, one small step each day, and a way to stay close to your therapist between sessions if you have one.')}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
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

      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        {/* Straight after the first screen: what Theralink is, in plain words. */}
        <section aria-labelledby="landing-what" className="pt-16 md:pt-28">
          <Heading id="landing-what">{t('clientLanding.what1', 'What Theralink')} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.what2', 'is for.')}</span></Heading>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground md:text-[18px]">
            {t('clientLanding.whatLead', 'A place to steady yourself, understand what you are feeling and build skills that last. Use it on your own, or alongside therapy.')}
          </p>
          <ul className="mt-8 divide-y divide-border/70 overflow-hidden rounded-[22px] border border-border/70 bg-card md:mt-10 md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
            {whatItIs.map(({ icon: Icon, when, title, body }) => (
              <li key={title} className="flex gap-4 p-5 md:flex-col md:gap-5 md:p-8">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage-pale text-forest" aria-hidden="true"><Icon className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-sage">{when}</p>
                  <h3 className="mt-1 font-display text-[19px] leading-snug text-foreground md:text-[21px]">{title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="landing-mind" className="pt-16 md:pt-28">
          <Heading id="landing-mind">{t('clientLanding.mind1', "Whatever you're")} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.mind2', 'carrying.')}</span></Heading>
          <ul className="mt-8 grid grid-cols-2 gap-3.5 md:mt-10 md:grid-cols-4 md:gap-5">
            {tiles.map((tile) => (
              <li key={tile.id}>
                <Link to={tile.to} onClick={() => setIntent('client')} className="group relative block h-[210px] overflow-hidden rounded-[22px] md:h-[260px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-[240px] lg:h-[300px]">
                  <img src={tile.img} alt="" width={600} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-[rgba(10,30,22,.8)]" />
                  <span className="absolute bottom-3.5 left-3.5 font-display text-[20px] text-white">{tile.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="landing-get" className="pt-16 md:pt-28">
          <Heading id="landing-get">{t('clientLanding.get1', 'Built for real life,')} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.get2', 'not perfect days.')}</span></Heading>
          <ul className="mt-8 grid grid-cols-2 gap-3.5 md:mt-10 md:grid-cols-4 md:gap-5">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[22px] border border-border/70 bg-card p-5 md:p-7">
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-[17px] w-[17px]" /></span>
                <h3 className="mt-4 font-sans text-[16px] font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
          <Link to="/get-help" className="mt-5 flex min-h-[56px] items-center gap-3 rounded-[18px] border border-border/70 bg-card px-5 py-4 text-[15px] text-foreground hover:bg-muted/40">
            <LifeBuoy className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            <span><strong className="font-semibold">{t('clientLanding.crisisLead', 'Need help now?')}</strong> {t('clientLanding.crisisLink', 'Get crisis support')}</span>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </section>

        <section id="how-it-works" aria-labelledby="landing-how" className="scroll-mt-20 pt-16 md:pt-28">
          <Heading id="landing-how">{t('clientLanding.hwTitle1', 'From a hard moment')} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.hwTitle2', 'to a better week.')}</span></Heading>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground md:text-[18px]">{t('clientLanding.hwLead', 'Here is what happens when you use Theralink, step by step.')}</p>
          <ol className="mt-10 grid gap-5 md:mt-12 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-[22px] border border-border/70 bg-card p-6 md:p-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest font-display text-[18px] text-forest-foreground" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-5 font-display text-[21px] leading-snug text-foreground">{s.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="pricing" aria-labelledby="landing-price" className="scroll-mt-20 pt-16 md:pt-28">
          <Heading id="landing-price">{t('clientLanding.priceTitle1', 'Free for you.')} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.priceTitle2', 'Not a trial.')}</span></Heading>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground md:text-[18px]">{t('clientLanding.priceLead', 'Therapists pay for Theralink, so the people they support do not have to.')}</p>
          <div className="mt-8 grid gap-3.5 md:mt-10 md:grid-cols-2 md:gap-5">
            <div className="rounded-[22px] bg-forest p-6 text-forest-foreground md:p-8">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-forest-foreground/70">{t('clientLanding.freeName', 'Free')}</p>
              <p className="mt-2 font-display text-[40px] leading-none">£0 <span className="font-sans text-[15px] text-forest-foreground/70">{t('clientLanding.freeAlways', 'always')}</span></p>
              <ul className="mt-6 space-y-3">
                {freeIncludes.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[15px]"><Check className="h-4 w-4 shrink-0" aria-hidden="true" />{item}</li>
                ))}
              </ul>
              <Link to="/onboarding" onClick={() => setIntent('client')} className="mt-7 flex h-[52px] w-full items-center justify-center rounded-full bg-card text-base font-semibold text-forest hover:opacity-90">{t('clientLanding.startFree', 'Start free')}</Link>
              <p className="mt-3 text-center text-[13px] text-forest-foreground/70">{t('clientLanding.freeSmall', 'No card. No adverts.')}</p>
            </div>
            <div className="rounded-[22px] border border-border/70 bg-card p-6 md:p-8">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-sage">{t('clientLanding.plusName', 'Thera Plus, optional')}</p>
              <p className="mt-2 font-display text-[40px] leading-none text-foreground">£4.99 <span className="font-sans text-[15px] text-muted-foreground">{t('clientLanding.plusPer', 'a month')}</span></p>
              <p className="mt-6 text-[15px] leading-relaxed text-foreground">{t('clientLanding.plusBody', 'Everything in Free, plus up to 1,000 Thera replies a day.')}</p>
              <p className="mt-2 text-[14px] text-muted-foreground">{t('clientLanding.plusSmall', 'Only if you want more. Cancel any time.')}</p>
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="landing-privacy" className="mt-16 bg-[#24221e] py-14 text-[#f3efe7] md:mt-28 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="landing-privacy" className="font-display text-[30px] leading-[1.12] tracking-tight md:text-[38px]">
            {t('clientLanding.private1', 'Your thoughts are yours.')} <span className="italic font-light text-[#d6b378]">{t('clientLanding.private2', 'Full stop.')}</span>
          </h2>
          <ol className="mt-8 grid gap-5 text-[16px] leading-relaxed md:grid-cols-3 md:gap-8">
            {privacy.map((p, i) => (
              <li key={p} className="flex gap-2.5"><span className="shrink-0 text-[#d6b378]" aria-hidden="true">0{i + 1}</span>{p}</li>
            ))}
          </ol>
          <Link to="/trust" className="mt-8 inline-flex min-h-11 items-center text-[15px] text-[#d6b378] underline underline-offset-4">{t('clientLanding.protect', 'How we protect you')} →</Link>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <ul className="grid grid-cols-1 gap-3.5 pt-16 min-[420px]:grid-cols-2 md:gap-5 md:pt-24">
          {[
            { title: t('clientLanding.therapistsTitle', 'For therapists'), body: t('clientLanding.therapistsBody', 'See how clients are doing between sessions.'), to: '/become-therapist' },
            { title: t('clientLanding.orgsTitle', 'For organisations'), body: t('clientLanding.orgsBody', 'Real support for staff and students.'), to: '/organisations' },
          ].map((c) => (
            <li key={c.to}>
              <Link to={c.to} className="block h-full rounded-[22px] border border-border/70 bg-card p-5 hover:bg-muted/30 md:p-7">
                <span className="block font-display text-[19px] text-foreground">{c.title}</span>
                <span className="mt-1.5 block text-[14px] leading-relaxed text-muted-foreground">{c.body}</span>
                <span className="mt-4 block text-[14px] font-semibold text-forest">{t('clientLanding.seeMore', 'See more')} →</span>
              </Link>
            </li>
          ))}
        </ul>

        <section aria-labelledby="landing-end" className="my-16 rounded-[28px] bg-forest px-6 py-12 text-center text-forest-foreground md:my-24 md:py-20">
          <h2 id="landing-end" className="font-display text-[28px] leading-tight md:text-[34px]">{t('clientLanding.endTitle', "You don't have to")} <span className="italic font-light text-white/80">{t('clientLanding.endTitle2', 'carry it alone.')}</span></h2>
          <Link to="/onboarding" onClick={() => setIntent('client')} className="mx-auto mt-7 flex h-[54px] max-w-[340px] items-center justify-center rounded-full bg-white text-base font-semibold text-forest hover:bg-white/90">
            {t('clientLanding.startFree', 'Start free')}
          </Link>
          <p className="mt-4 text-[13.5px] opacity-80">{t('clientLanding.endNote', 'Free · No card')}</p>
        </section>
      </div>
    </div>
  );
}
