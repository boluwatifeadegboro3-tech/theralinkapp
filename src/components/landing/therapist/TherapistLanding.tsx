import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BellRing, Layers, Search, ShieldCheck } from 'lucide-react';
import workspaceHero from '@/assets/therapist-workspace-hero.webp';
import consolePreview from '@/assets/landing-therapist-preview.webp';
import { THERAPIST_PRICING } from '@/lib/therapistSubscription';

type Audience = 'therapist' | 'client';

const setIntent = () => {
  try { localStorage.setItem('theralink_role_intent', 'therapist'); } catch { /* optional */ }
};

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[30px] leading-[1.12] tracking-tight text-foreground md:text-[38px]">
      {children}
    </h2>
  );
}

/**
 * The therapist landing page. Every line says what Theralink does for the therapist,
 * so it reads as less admin, not another dashboard to keep up with.
 */
export function TherapistLanding({ onAudienceChange, faq }: { onAudienceChange: (a: Audience) => void; faq?: ReactNode }) {
  const { t } = useTranslation('landing');

  const photoCards = [
    { img: consolePreview, title: t('therapistLanding.pc1Title', 'Walk in already knowing'), body: t('therapistLanding.pc1Body', 'Their week, summarised for you. No catch-up needed.') },
    { img: workspaceHero, title: t('therapistLanding.pc2Title', 'Set it once'), body: t('therapistLanding.pc2Body', 'Send a practice. Theralink reminds them, not you.') },
  ];
  const features = [
    { icon: Layers, title: t('therapistLanding.f1Title', 'One place, not five'), body: t('therapistLanding.f1Body', 'Notes, sessions, messages.') },
    { icon: Search, title: t('therapistLanding.f2Title', 'Be found'), body: t('therapistLanding.f2Body', 'People looking for help can find you.') },
    { icon: BellRing, title: t('therapistLanding.f3Title', 'Reminders sent for you'), body: t('therapistLanding.f3Body', 'Fewer missed sessions.') },
    { icon: ShieldCheck, title: t('therapistLanding.f4Title', 'Secure by default'), body: t('therapistLanding.f4Body', 'Encrypted. GDPR-aligned.') },
  ];
  const whatItIs = [
    { when: t('therapistLanding.w1When', 'Your practice'), title: t('therapistLanding.w1Title', 'Everything in one place'), body: t('therapistLanding.w1Body', 'Session notes, treatment plans, video sessions, your calendar and payment taken before a session is booked.') },
    { when: t('therapistLanding.w2When', 'Between sessions'), title: t('therapistLanding.w2Title', 'See the week, not just the hour'), body: t('therapistLanding.w2Body', 'Clients check in and do the practices you send. Before each session you read a short brief written from what they shared.') },
    { when: t('therapistLanding.w3When', 'Your clients'), title: t('therapistLanding.w3Title', 'Free for them, simple to join'), body: t('therapistLanding.w3Body', 'Import your list or send one link. They join on any phone and never pay for Theralink.') },
  ];
  const steps = [
    { title: t('therapistLanding.hw1Title', 'Set up in about five minutes'), body: t('therapistLanding.hw1Body', 'Your profile, your session fee and your hours. Nothing to install.') },
    { title: t('therapistLanding.hw2Title', 'Bring your clients with you'), body: t('therapistLanding.hw2Body', 'Import your list from a spreadsheet or send one link. Clients join on any phone and it costs them nothing.') },
    { title: t('therapistLanding.hw3Title', 'See the week, not just the hour'), body: t('therapistLanding.hw3Body', 'Clients check in and do the practices you send. Theralink reminds them, so you do not have to chase.') },
    { title: t('therapistLanding.hw4Title', 'Read one brief before each session'), body: t('therapistLanding.hw4Body', 'Safety first, what to carry over from earlier sessions, what changed, what they want to bring and where the plan stands.') },
    { title: t('therapistLanding.hw5Title', 'Run the session in one place'), body: t('therapistLanding.hw5Body', 'Video, notes beside the call, the treatment plan and goals. No switching between five tools.') },
    { title: t('therapistLanding.hw6Title', 'Get paid before you meet'), body: t('therapistLanding.hw6Body', 'Clients pay when they book and the money goes to your own account. Fewer no-shows, no invoices to chase.') },
  ];
  const plans = [
    { name: t('therapistLanding.planFree', 'Free'), price: '£0', per: '', body: t('therapistLanding.planFreeBody', 'Up to 3 clients, with every feature. No card needed.') },
    { name: t('therapistLanding.planStarter', 'Starter'), price: `£${THERAPIST_PRICING.starter_monthly.amount}`, per: t('therapistLanding.perMonth', 'a month'), body: t('therapistLanding.planStarterBody', 'Up to 10 clients.') },
    { name: t('therapistLanding.planPro', 'Pro'), price: `£${THERAPIST_PRICING.pro_monthly.amount}`, per: t('therapistLanding.perMonth', 'a month'), body: t('therapistLanding.planProBody', 'Unlimited clients.') },
  ];
  const trust = [
    t('therapistLanding.p1', 'Encrypted. Never used to train AI.'),
    t('therapistLanding.p2', 'AI summarises. It never diagnoses or decides.'),
    t('therapistLanding.p3', 'Clients see only what they choose to share.'),
  ];
  const audiences: { key: string; label: string; active?: boolean; onClick?: () => void; to?: string }[] = [
    { key: 'client', label: t('clientLanding.forMe', 'For me'), onClick: () => onAudienceChange('client') },
    { key: 'therapist', label: t('clientLanding.forTherapists', "I'm a therapist"), active: true },
    { key: 'org', label: t('clientLanding.forOrganisations', 'For organisations'), to: '/organisations' },
  ];
  // One row on every phone: the three choices sit side by side and never wrap.
  const pill = 'inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-3 text-[12.5px] font-semibold transition-colors min-[400px]:px-4 min-[400px]:text-[13.5px]';

  return (
    // A wrapper (not a fragment) so the app-wide 'fill the width' rule for main > div skips these bounded sections.
    <div>
      <section aria-labelledby="th-landing-title" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white md:min-h-[620px] lg:min-h-[680px]">
        <img src={workspaceHero} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.3)_40%,rgba(10,30,22,.9))]" />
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
          <div className="max-w-[600px]">
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-white/90">{t('therapistLanding.eyebrow', 'Practice software for therapists')}</p>
            <h1 id="th-landing-title" className="font-display text-[40px] leading-[1.06] tracking-tight md:text-[54px] lg:text-[64px]">
              {t('therapistLanding.title1', 'Know how their week went,')} <span className="italic font-light text-white">{t('therapistLanding.title2', 'before they sit down.')}</span>
            </h1>
            <p className="mt-4 max-w-[560px] text-[16.5px] leading-relaxed text-white/95 md:text-[18px]">
              {t('therapistLanding.subtitleClear', 'Theralink is where you run your practice and stay connected to clients between sessions: notes, plans, video sessions and payments in one place, with a short brief on each client before you meet.')}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/therapist/onboarding" onClick={setIntent} className="inline-flex h-[54px] items-center justify-center rounded-full bg-white px-7 text-base font-semibold text-forest hover:bg-white/90">
                {t('therapistLanding.create', 'Create free account')}
              </Link>
              <a href="#th-how-it-works" className="inline-flex h-[50px] items-center justify-center rounded-full border border-white/60 px-6 text-[15px] font-semibold text-white hover:bg-white/10 sm:h-[54px]">
                {t('clientLanding.howItWorks', 'How it works')}
              </a>
            </div>
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-white/90">
              <span>{t('therapistLanding.trust1', 'Private and secure')}</span>
              <span>{t('therapistLanding.trust2', 'Free to start')}</span>
              <span>{t('therapistLanding.trust3', 'Worldwide')}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        {/* Straight after the first screen: what Theralink is, in plain words. */}
        <section aria-labelledby="th-landing-what" className="pt-16 md:pt-28">
          <Heading id="th-landing-what">{t('therapistLanding.what1', 'What Theralink')} <span className="italic font-light text-[#4b7a63]">{t('therapistLanding.what2', 'does for you.')}</span></Heading>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground md:text-[18px]">
            {t('therapistLanding.whatLead', 'One system for the work around therapy, and a free app for your clients that shows you the week between sessions.')}
          </p>
          <ul className="mt-8 grid gap-3.5 md:mt-10 md:grid-cols-3 md:gap-5">
            {whatItIs.map((w) => (
              <li key={w.title} className="rounded-[22px] border border-border/70 bg-card p-6 md:p-8">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-forest">{w.when}</p>
                <h3 className="mt-3 font-display text-[22px] leading-snug text-foreground">{w.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{w.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[14.5px] text-muted-foreground">{t('therapistLanding.whatNote', 'Free for up to three clients. Clinical decisions always stay with you.')}</p>
        </section>

        <section aria-labelledby="th-landing-get" className="pt-16 md:pt-28">
          <Heading id="th-landing-get">{t('therapistLanding.get1', 'Less admin,')} <span className="italic font-light text-[#4b7a63]">{t('therapistLanding.get2', 'not more.')}</span></Heading>
          <ul className="mt-8 grid gap-3.5 md:mt-10 md:grid-cols-2 md:gap-5">
            {photoCards.map((c) => (
              <li key={c.title} className="relative h-[220px] overflow-hidden rounded-[22px] md:h-[320px]">
                <img src={c.img} alt="" width={1200} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-35% to-[rgba(10,30,22,.88)]" />
                <span className="absolute inset-x-5 bottom-5 text-white">
                  <h3 className="font-display text-[21px] leading-tight">{c.title}</h3>
                  <span className="mt-1 block text-[14px] text-white/90">{c.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className="mt-3.5 grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 md:mt-5 md:grid-cols-4 md:gap-5">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[22px] border border-border/70 bg-card p-5 md:p-7">
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-[17px] w-[17px]" /></span>
                <h3 className="mt-4 font-sans text-[16px] font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="th-how-it-works" aria-labelledby="th-landing-how" className="scroll-mt-20 pt-16 md:pt-28">
          <Heading id="th-landing-how">{t('therapistLanding.hwTitle1', 'From sign-up')} <span className="italic font-light text-[#4b7a63]">{t('therapistLanding.hwTitle2', 'to a prepared session.')}</span></Heading>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground md:text-[18px]">{t('therapistLanding.hwLead', 'What using Theralink looks like, from your first day to the minutes before a client arrives.')}</p>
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

        <section id="pricing" aria-labelledby="th-landing-price" className="scroll-mt-20 pt-16 md:pt-28">
          <Heading id="th-landing-price">{t('therapistLanding.priceTitle1', 'Simple pricing.')} <span className="italic font-light text-[#4b7a63]">{t('therapistLanding.priceTitle2', 'Free for your clients.')}</span></Heading>
          <div className="mt-8 rounded-[22px] border border-forest/20 bg-forest/[0.06] p-6 md:mt-10 md:p-8">
            <h3 className="font-display text-[22px] leading-snug text-foreground">{t('therapistLanding.priceClientsTitle', 'Theralink is free for clients')}</h3>
            <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-foreground/85">{t('therapistLanding.priceClientsBody', 'Your clients never pay to join you, check in, do the practices you send or message you, and you are never charged for what they use. Your plan is the only cost.')}</p>
          </div>
          <ul className="mt-5 grid gap-5 md:grid-cols-3 md:gap-6">
            {plans.map((plan) => (
              <li key={plan.name} className="rounded-[22px] border border-border/70 bg-card p-6 md:p-8">
                <h3 className="font-sans text-[16px] font-semibold text-foreground">{plan.name}</h3>
                <p className="mt-3 font-display text-[34px] leading-none text-foreground">{plan.price}<span className="ml-1.5 font-sans text-[14px] text-muted-foreground">{plan.per}</span></p>
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{plan.body}</p>
              </li>
            ))}
          </ul>
          <Link to="/become-therapist#pricing" className="mt-6 inline-flex min-h-11 items-center text-[15px] font-semibold text-forest hover:underline">{t('therapistLanding.priceLink', 'See everything in each plan')} →</Link>
        </section>
      </div>

      <section aria-labelledby="th-landing-trust" className="mt-16 bg-[#24221e] py-14 text-[#f3efe7] md:mt-28 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 id="th-landing-trust" className="font-display text-[30px] leading-[1.12] tracking-tight md:text-[38px]">
            {t('therapistLanding.trustTitle1', 'Your judgement.')} <span className="italic font-light text-[#d6b378]">{t('therapistLanding.trustTitle2', 'Our safeguards.')}</span>
          </h2>
          <ol className="mt-8 grid gap-5 text-[16px] leading-relaxed md:grid-cols-3 md:gap-8">
            {trust.map((p, i) => (
              <li key={p} className="flex gap-2.5"><span className="shrink-0 text-[#d6b378]" aria-hidden="true">0{i + 1}</span>{p}</li>
            ))}
          </ol>
          <Link to="/trust" className="mt-8 inline-flex min-h-11 items-center text-[15px] text-[#d6b378] underline underline-offset-4">{t('therapistLanding.trustLink', 'Trust Centre')} →</Link>
        </div>
      </section>

      {faq}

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

        <section aria-labelledby="th-landing-end" className="my-16 rounded-[28px] bg-forest px-6 py-12 text-center text-forest-foreground md:my-24 md:py-20">
          <h2 id="th-landing-end" className="font-display text-[28px] leading-tight md:text-[34px]">{t('therapistLanding.endTitle1', 'Spend your time on therapy,')} <span className="italic font-light text-white/80">{t('therapistLanding.endTitle2', 'not paperwork.')}</span></h2>
          <Link to="/therapist/onboarding" onClick={setIntent} className="mx-auto mt-7 flex h-[54px] max-w-[340px] items-center justify-center rounded-full bg-white text-base font-semibold text-forest hover:bg-white/90">
            {t('therapistLanding.create', 'Create free account')}
          </Link>
          <p className="mt-4 text-[13.5px] opacity-80">{t('therapistLanding.endNote', 'Free to start · No card')}</p>
        </section>
      </div>
    </div>
  );
}
