import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AudiencePicker } from '@/components/landing/AudiencePicker';
import { WhatTherapistsGet } from './WhatTherapistsGet';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import therapyRoom from '@/assets/landing-therapy-room.webp';
import { THERAPIST_PRICING } from '@/lib/therapistSubscription';

type Audience = 'therapist' | 'client';

const setIntent = () => {
  try { localStorage.setItem('theralink_role_intent', 'therapist'); } catch { /* optional */ }
};

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="tl-reveal font-display text-[30px] leading-[1.12] tracking-tight text-foreground md:text-[38px]">
      {children}
    </h2>
  );
}

/**
 * The therapist landing page, in the same calm order as the client one: a first
 * screen with one action, what therapists say to themselves, three things
 * Theralink does, the price, and what stays private. Detail lives on /become-therapist.
 */
export function TherapistLanding({ onAudienceChange }: { onAudienceChange: (a: Audience) => void }) {
  const { t } = useTranslation('landing');
  const rootRef = useRef<HTMLDivElement>(null);
  useScrollReveal(rootRef);

  // What therapists say to themselves, and what Theralink does about it.
  const talk = [
    { say: t('therapistLanding.say1', 'What did we agree last time?'), answer: t('therapistLanding.answer1', 'One short page before each session: what you agreed, what has happened since, and what they want to talk about.') },
    { say: t('therapistLanding.say2', 'They said the week was fine.'), answer: t('therapistLanding.answer2', 'Clients check in between sessions and choose what you see. You read it in their own words.') },
    { say: t('therapistLanding.say3', "I'll do my notes tonight."), answer: t('therapistLanding.answer3', 'Write them beside the video call. What you agreed comes back to you before the next session.') },
  ];
  const plans = [
    { name: t('therapistLanding.planFree', 'Free'), price: '£0', per: '', body: t('therapistLanding.planFreeShort', 'Up to 3 clients') },
    { name: t('therapistLanding.planStarter', 'Starter'), price: `£${THERAPIST_PRICING.starter_monthly.amount}`, per: t('therapistLanding.perMonth', 'a month'), body: t('therapistLanding.planStarterShort', 'Up to 10 clients') },
    { name: t('therapistLanding.planPro', 'Pro'), price: `£${THERAPIST_PRICING.pro_monthly.amount}`, per: t('therapistLanding.perMonth', 'a month'), body: t('therapistLanding.planProShort', 'Unlimited clients') },
  ];
  const trust = [
    t('therapistLanding.p1', 'Encrypted. Never used to train AI.'),
    t('therapistLanding.p2', 'AI summarises. It never diagnoses or decides.'),
    t('therapistLanding.p3Shared', "You see what clients choose to share, and you're told if someone may be in danger."),
  ];

  return (
    // A wrapper (not a fragment) so the app-wide 'fill the width' rule for main > div skips these bounded sections.
    <div ref={rootRef}>
      <section aria-labelledby="th-landing-title" className="relative isolate flex bg-[#12291f] min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white md:min-h-[620px] lg:min-h-[680px]">
        <img src={therapyRoom} alt="" width={1024} height={1280} fetchPriority="high" className="absolute inset-x-0 top-0 -z-10 h-[440px] w-full object-cover object-bottom md:inset-y-0 md:left-auto md:h-full md:w-[62%] md:object-[50%_30%]" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[441px] bg-[linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.08)_35%,rgba(18,41,31,.6)_72%,#12291f)] md:inset-0 md:h-auto md:bg-[linear-gradient(90deg,#12291f_38%,rgba(18,41,31,.55)_58%,rgba(18,41,31,.1)_85%)]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-[#12291f]" />
        <div className="mx-auto w-full max-w-6xl px-5 pt-6 md:px-8">
          <AudiencePicker active="therapist" onChange={onAudienceChange} />
        </div>
        <div className="mx-auto mt-auto w-full max-w-6xl px-5 pb-10 pt-10 md:px-8 md:pb-16">
          <div className="max-w-[600px]">
            <h1 id="th-landing-title" style={{ '--i': 1 } as CSSProperties} className="tl-rise-in font-display text-[40px] leading-[1.06] tracking-tight md:text-[54px] lg:text-[64px]">
              {t('therapistLanding.title1', 'Know how their week went,')} <span className="italic font-light text-white">{t('therapistLanding.title2', 'before they sit down.')}</span>
            </h1>
            <p style={{ '--i': 2 } as CSSProperties} className="tl-rise-in mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-white/95 md:text-[18px]">
              {t('therapistLanding.subtitleShort', 'Notes, video sessions and payments in one place, with a short brief on each client before you meet.')}
            </p>
            <div style={{ '--i': 3 } as CSSProperties} className="tl-rise-in mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/therapist/onboarding" onClick={setIntent} className="inline-flex h-[54px] items-center justify-center rounded-full bg-white px-7 text-base font-semibold text-[#1f4736] hover:bg-white/90">
                {t('therapistLanding.create', 'Create free account')}
              </Link>
              <a href="#how-it-works" className="inline-flex h-[54px] items-center justify-center rounded-full border border-white/60 px-6 text-base font-semibold text-white hover:bg-white/10">
                {t('clientLanding.howItWorks', 'How it works')}
              </a>
            </div>
            <p style={{ '--i': 4 } as CSSProperties} className="tl-rise-in mt-4 text-[14.5px] text-white/90">{t('therapistLanding.licenceCheck', 'We check your licence before you see clients.')}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="th-landing-talk" className="bg-[#12291f] text-[#f7f3ee]">
        <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20">
          <h2 id="th-landing-talk" className="tl-reveal text-balance font-display text-[38px] leading-[1.1] tracking-tight md:text-[54px]">
            {t('therapistLanding.talk1', 'The work around the work')} <span className="italic font-light text-[#a9cbb7]">{t('therapistLanding.talk2', 'takes your evenings.')}</span>
          </h2>
          <ul className="mt-11 grid gap-11 md:mt-14 md:grid-cols-3 md:gap-12">
            {talk.map(({ say, answer }, i) => (
              <li key={say} style={{ '--i': i } as CSSProperties} className="tl-reveal">
                <p className="text-balance font-display text-[29px] italic leading-[1.18] md:text-[30px]"><q>{say}</q></p>
                <p className="mt-3 text-[17px] leading-relaxed text-[#d3ddd6]">{answer}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <WhatTherapistsGet />

        <section id="pricing" aria-labelledby="th-landing-price" className="scroll-mt-20 pt-16 md:pt-28">
          <Heading id="th-landing-price">{t('therapistLanding.priceTitle1', 'Simple pricing.')} <span className="italic font-light text-[#4b7a63] dark:text-sage">{t('therapistLanding.priceTitle2', 'Free for your clients.')}</span></Heading>
          <ul className="tl-reveal mt-8 divide-y divide-border/70 rounded-[22px] border border-border/70 bg-card px-5 md:mt-10 md:grid md:grid-cols-3 md:divide-x md:divide-y-0 md:px-0">
            {plans.map((plan) => (
              <li key={plan.name} className="flex items-center justify-between gap-4 py-5 md:block md:p-8">
                <span>
                  <h3 className="font-display text-[20px] leading-tight text-foreground">{plan.name}</h3>
                  <span className="mt-1 block text-[15px] text-muted-foreground">{plan.body}</span>
                </span>
                <span className="shrink-0 text-right md:mt-5 md:block md:text-left"><span className="font-display text-[26px] text-foreground">{plan.price}</span>{plan.per && <span className="ml-1.5 text-[14px] text-muted-foreground">{plan.per}</span>}</span>
              </li>
            ))}
          </ul>
          <Link to="/become-therapist#pricing" className="mt-4 inline-flex min-h-11 items-center text-[15px] font-semibold text-forest hover:underline">{t('therapistLanding.priceLink', 'See everything in each plan')} →</Link>
        </section>
      </div>

      <section aria-labelledby="th-landing-trust" className="mt-16 bg-sage-pale py-14 text-forest dark:text-foreground md:mt-28 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="th-landing-trust" className="tl-reveal font-display text-[30px] leading-[1.12] tracking-tight md:text-[38px]">
            {t('therapistLanding.trustTitle1', 'Your judgement.')} <span className="italic font-light text-[#3d6a54] dark:text-sage">{t('therapistLanding.trustTitle2', 'Our safeguards.')}</span>
          </h2>
          <ol className="mt-8 grid gap-5 text-[16px] leading-relaxed md:grid-cols-3 md:gap-8">
            {trust.map((p, i) => (
              <li key={p} style={{ '--i': i } as CSSProperties} className="tl-reveal flex gap-2.5"><span className="shrink-0 text-[#3d6a54] dark:text-sage" aria-hidden="true">0{i + 1}</span>{p}</li>
            ))}
          </ol>
          <Link to="/trust" className="mt-8 inline-flex min-h-11 items-center text-[15px] text-[#3d6a54] underline underline-offset-4 dark:text-sage">{t('therapistLanding.trustLink', 'Trust Centre')} →</Link>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <ul className="grid grid-cols-1 gap-3.5 pt-16 min-[420px]:grid-cols-2 md:gap-5 md:pt-24">
          <li>
            <button type="button" onClick={() => { onAudienceChange('client'); window.scrollTo({ top: 0 }); }} className="block h-full w-full rounded-[22px] border border-border/70 bg-card p-5 text-left hover:bg-muted/30 md:p-7">
              <span className="block font-display text-[19px] text-foreground">{t('therapistLanding.selfTitle', 'Need support yourself?')}</span>
              <span className="mt-1.5 block text-[14px] leading-relaxed text-muted-foreground">{t('therapistLanding.selfBody', 'Theralink is for everyone.')}</span>
              <span className="mt-4 block text-[14px] font-semibold text-forest">{t('clientLanding.forMe', 'For me')} →</span>
            </button>
          </li>
          <li>
            <Link to="/organisations" className="block h-full rounded-[22px] border border-border/70 bg-card p-5 hover:bg-muted/30 md:p-7">
              <span className="block font-display text-[19px] text-foreground">{t('clientLanding.orgsTitle', 'For organisations')}</span>
              <span className="mt-1.5 block text-[14px] leading-relaxed text-muted-foreground">{t('therapistLanding.orgsBody', 'Group practices and clinics.')}</span>
              <span className="mt-4 block text-[14px] font-semibold text-forest">{t('clientLanding.seeMore', 'See more')} →</span>
            </Link>
          </li>
        </ul>

        <section aria-labelledby="th-landing-end" className="tl-reveal my-16 rounded-[28px] bg-forest px-6 py-12 text-center text-forest-foreground md:my-24 md:py-20">
          <h2 id="th-landing-end" className="font-display text-[28px] leading-tight md:text-[34px]">{t('therapistLanding.endTitle1', 'Spend your time on therapy,')} <span className="italic font-light text-white/80">{t('therapistLanding.endTitle2', 'not paperwork.')}</span></h2>
          <Link to="/therapist/onboarding" onClick={setIntent} className="mx-auto mt-7 flex h-[54px] max-w-[340px] items-center justify-center rounded-full bg-white text-base font-semibold text-[#1f4736] hover:bg-white/90">
            {t('therapistLanding.create', 'Create free account')}
          </Link>
          <p className="mt-4 text-[13.5px] opacity-80">{t('therapistLanding.endNote', 'Free to start · No card')}</p>
        </section>
      </div>
    </div>
  );
}
