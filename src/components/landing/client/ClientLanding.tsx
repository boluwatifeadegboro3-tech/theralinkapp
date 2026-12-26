import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, LifeBuoy } from 'lucide-react';
import heroForest from '@/assets/landing-hero-forest.webp';
import heroForestPhone from '@/assets/landing-hero-forest-phone.webp';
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
    <h2 id={id} className="tl-reveal font-display text-[30px] leading-[1.12] tracking-tight text-foreground md:text-[38px]">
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
  const rootRef = useRef<HTMLDivElement>(null);
  useScrollReveal(rootRef);

  const tiles = [
    { id: 'anxiety', img: anxiety, label: t('clientLanding.tileAnxiety', 'Anxiety'), to: '/reset' },
    { id: 'sleep', img: sleep, label: t('clientLanding.tileSleep', 'Sleep'), to: '/onboarding?for=sleep' },
    { id: 'lowMood', img: lowMood, label: t('clientLanding.tileLowMood', 'Low mood'), to: '/onboarding?for=low-mood' },
    { id: 'stress', img: stress, label: t('clientLanding.tileStress', 'Stress'), to: '/onboarding?for=stress' },
  ];
  // What someone is feeling, then what Theralink does about it. No promise of a cure or a date.
  const whatItIs = [
    { when: t('clientLanding.for1When', 'When it all feels too much'), title: t('clientLanding.for1Title', 'Get through the next two minutes.'), body: t('clientLanding.for1Body', 'We stay with you, one small step at a time. Any hour, day or night.') },
    { when: t('clientLanding.for2When', "When you haven't felt like yourself"), title: t('clientLanding.for2Title', "Work out what's weighing on you."), body: t('clientLanding.for2Body', 'Then start to change it, with one thing you can do today.') },
    { when: t('clientLanding.for3When', "When you haven't told anyone"), title: t('clientLanding.for3Title', 'Say it here first.'), body: t('clientLanding.for3Body', 'Write it down or talk it through. You choose who sees it.') },
  ];
  // One person's week, with the kind of thing Theralink says at each point.
  const week = [
    { when: t('clientLanding.week1When', 'Tuesday, 2:40 at night'), title: t('clientLanding.week1Title', "You're awake, going over it again."), quote: t('clientLanding.week1Quote', "Write down the thought that keeps coming back. Then the first thing you'll do about it tomorrow.") },
    { when: t('clientLanding.week2When', 'Wednesday morning'), title: t('clientLanding.week2Title', "The thing you've been putting off gets smaller."), quote: t('clientLanding.week2Quote', 'You only need one line: can we talk about the deadline before lunch?') },
    { when: t('clientLanding.week3When', 'Friday evening'), title: t('clientLanding.week3Title', 'It comes back. This time you know what to do.'), quote: t('clientLanding.week3Quote', 'Writing it down helped on Tuesday. Shall we start there?') },
    { when: t('clientLanding.week4When', 'Sunday'), title: t('clientLanding.week4Title', "You can see what's helping you."), quote: t('clientLanding.week4Quote', 'You slept better on the two nights you wrote things down.') },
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
    <div ref={rootRef}>
      {/* First screen: what it is, and one clear action. */}
      <section aria-labelledby="landing-title" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white md:min-h-[620px] lg:min-h-[680px]">
        {/* Upright screens only ever show the middle of the photo, so they get just that part. */}
        <picture>
          <source media="(max-aspect-ratio: 13/20)" srcSet={heroForestPhone} />
          <img src={heroForest} alt="" width={1600} height={1000} fetchPriority="high" className="tl-hero-settle absolute inset-0 -z-10 h-full w-full object-cover" />
        </picture>
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.08)_35%,rgba(10,30,22,.85))]" />
        {/* Pale mist sits behind the headline on wide screens; shade that side so the words stay readable. */}
        <span aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(10,30,22,.62),rgba(10,30,22,.3)_45%,transparent_72%)] md:block" />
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
            <p className="tl-rise-in mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-white/90">{t('clientLanding.eyebrow', 'A free, private mental wellbeing app')}</p>
            <h1 id="landing-title" style={{ '--i': 1 } as CSSProperties} className="tl-rise-in font-display text-[40px] leading-[1.06] tracking-tight md:text-[54px] lg:text-[64px]">
              {t('clientLanding.title1', 'Mental wellbeing support,')} <span className="italic font-light text-white">{t('clientLanding.title2', 'always within reach.')}</span>
            </h1>
            <p style={{ '--i': 2 } as CSSProperties} className="tl-rise-in mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-white/95 md:text-[18px]">
              {t('clientLanding.subtitleClear', 'Theralink helps you look after your mind: two-minute help when a moment is hard, one small step each day, and a way to stay close to your therapist between sessions if you have one.')}
            </p>
            <div style={{ '--i': 3 } as CSSProperties} className="tl-rise-in mt-7 flex flex-col gap-3 sm:flex-row">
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
          <ul className="mt-7 border-y border-border md:mt-10 md:grid md:grid-cols-3 md:gap-10 md:border-b-0">
            {whatItIs.map(({ when, title, body }, i) => (
              <li key={title} style={{ '--i': i } as CSSProperties} className="tl-reveal border-t border-border py-6 first:border-t-0 md:border-t-0 md:py-9">
                <p className="text-[15px] font-semibold text-sage">{when}</p>
                <h3 className="mt-1.5 text-balance font-display text-[25px] leading-[1.2] tracking-tight text-foreground md:text-[28px]">{title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="landing-mind" className="pt-16 md:pt-28">
          <Heading id="landing-mind">{t('clientLanding.mind1', "Whatever you're")} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.mind2', 'carrying.')}</span></Heading>
          <ul className="mt-8 grid grid-cols-2 gap-3.5 md:mt-10 md:grid-cols-4 md:gap-5">
            {tiles.map((tile, i) => (
              <li key={tile.id} style={{ '--i': i % 4 } as CSSProperties} className="tl-reveal">
                <Link to={tile.to} onClick={() => setIntent('client')} className="group relative block h-[210px] overflow-hidden rounded-[22px] md:h-[260px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-[240px] lg:h-[300px]">
                  <img src={tile.img} alt="" width={600} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-[rgba(10,30,22,.8)]" />
                  <span className="absolute bottom-3.5 left-3.5 font-display text-[20px] text-white">{tile.label}</span>
                </Link>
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
          <ol className="mt-9 md:mt-12 lg:grid lg:grid-cols-4 lg:gap-7">
            {week.map((d, i) => (
              <li key={d.when} style={{ '--i': i } as CSSProperties} className="tl-reveal relative pb-10 ps-8 last:pb-0 lg:pb-0 lg:ps-0 lg:pt-8">
                {/* The line joins this day to the next one, so it always stops at Sunday. */}
                {i < week.length - 1 && <span aria-hidden="true" className="absolute -bottom-2 start-[5px] top-2 w-[1.5px] bg-sage/30 lg:-end-7 lg:bottom-auto lg:start-0 lg:top-[5px] lg:h-[1.5px] lg:w-auto" />}
                <span aria-hidden="true" className="absolute start-0 top-1.5 h-3 w-3 rounded-full bg-forest lg:top-0" />
                <p className="text-[15px] font-semibold text-sage">{d.when}</p>
                <h3 className="mt-1 text-balance font-display text-[23px] leading-[1.22] tracking-tight text-foreground">{d.title}</h3>
                <p className="mt-3 rounded-[18px] bg-sage-pale px-[18px] py-4 text-[16px] leading-relaxed text-forest dark:text-foreground md:max-w-xl"><q>{d.quote}</q></p>
              </li>
            ))}
          </ol>
        </section>

      </div>

      <section aria-labelledby="landing-privacy" className="mt-16 bg-[#24221e] py-14 text-[#f3efe7] md:mt-28 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="landing-privacy" className="tl-reveal font-display text-[30px] leading-[1.12] tracking-tight md:text-[38px]">
            {t('clientLanding.private1', 'Your thoughts are yours.')} <span className="italic font-light text-[#d6b378]">{t('clientLanding.private2', 'Full stop.')}</span>
          </h2>
          <ol className="mt-8 grid gap-5 text-[16px] leading-relaxed md:grid-cols-3 md:gap-8">
            {privacy.map((p, i) => (
              <li key={p} style={{ '--i': i } as CSSProperties} className="tl-reveal flex gap-2.5"><span className="shrink-0 text-[#d6b378]" aria-hidden="true">0{i + 1}</span>{p}</li>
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
          ].map((c, i) => (
            <li key={c.to} style={{ '--i': i } as CSSProperties} className="tl-reveal">
              <Link to={c.to} className="block h-full rounded-[22px] border border-border/70 bg-card p-5 hover:bg-muted/30 md:p-7">
                <span className="block font-display text-[19px] text-foreground">{c.title}</span>
                <span className="mt-1.5 block text-[14px] leading-relaxed text-muted-foreground">{c.body}</span>
                <span className="mt-4 block text-[14px] font-semibold text-forest">{t('clientLanding.seeMore', 'See more')} →</span>
              </Link>
            </li>
          ))}
        </ul>

        <section id="pricing" aria-labelledby="landing-end" className="tl-reveal scroll-mt-20 my-16 rounded-[28px] bg-forest px-6 py-12 text-center text-forest-foreground md:my-24 md:py-20">
          <h2 id="landing-end" className="font-display text-[28px] leading-tight md:text-[34px]">{t('clientLanding.endTitle', "You don't have to")} <span className="italic font-light text-white/80">{t('clientLanding.endTitle2', 'carry it alone.')}</span></h2>
          <p className="mt-3 text-[16px] opacity-85">{t('clientLanding.endFree', 'Free for you. Not a trial.')}</p>
          <Link to="/onboarding" onClick={() => setIntent('client')} className="mx-auto mt-7 flex h-[54px] max-w-[340px] items-center justify-center rounded-full bg-white text-base font-semibold text-forest hover:bg-white/90">
            {t('clientLanding.startFree', 'Start free')}
          </Link>
          <p className="mt-4 text-[13.5px] opacity-80">{t('clientLanding.freeSmall', 'No card. No adverts.')}</p>
        </section>
      </div>
    </div>
  );
}
