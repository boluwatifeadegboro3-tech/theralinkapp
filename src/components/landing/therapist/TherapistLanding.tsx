import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BellRing, Layers, Search, ShieldCheck } from 'lucide-react';
import workspaceHero from '@/assets/therapist-workspace-hero.webp';
import consolePreview from '@/assets/landing-therapist-preview.webp';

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
  const steps = [
    { title: t('therapistLanding.s1Title', 'Create your profile'), body: t('therapistLanding.s1Body', 'About 5 minutes.') },
    { title: t('therapistLanding.s2Title', 'Invite your clients'), body: t('therapistLanding.s2Body', 'Send one link. Free for them.') },
    { title: t('therapistLanding.s3Title', 'Walk in prepared'), body: t('therapistLanding.s3Body', 'They check in. You read the summary.') },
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
  const pill = 'inline-flex h-10 items-center rounded-full border px-4 text-[13.5px] font-semibold transition-colors';

  return (
    // A wrapper (not a fragment) so the app-wide 'fill the width' rule for main > div skips these bounded sections.
    <div>
      <section aria-labelledby="th-landing-title" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white md:min-h-[620px] lg:min-h-[680px]">
        <img src={workspaceHero} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.3)_40%,rgba(10,30,22,.9))]" />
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
          <div className="max-w-[600px]">
            <h1 id="th-landing-title" className="font-display text-[40px] leading-[1.06] tracking-tight md:text-[54px] lg:text-[64px]">
              {t('therapistLanding.title1', 'Know how their week went,')} <span className="italic font-light text-white">{t('therapistLanding.title2', 'before they sit down.')}</span>
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-white/90 md:text-[17px]">
              {t('therapistLanding.subtitle', 'Your clients check in between sessions. You get a two-minute summary. Nothing extra for you to fill in.')}
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Link to="/auth?mode=signup" onClick={setIntent} className="inline-flex h-[54px] items-center justify-center rounded-full bg-white px-7 text-base font-semibold text-forest hover:bg-white/90">
                {t('therapistLanding.create', 'Create free account')}
              </Link>
              <a href="#th-how-it-works" className="inline-flex h-[50px] items-center justify-center rounded-full border border-white/60 px-6 text-[15px] font-semibold text-white hover:bg-white/10 sm:h-[54px]">
                {t('clientLanding.howItWorks', 'How it works')}
              </a>
            </div>
            <p className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-white/85">
              <span>{t('therapistLanding.trust1', 'Private and secure')}</span>
              <span>{t('therapistLanding.trust2', 'Free to start')}</span>
              <span>{t('therapistLanding.trust3', 'Worldwide')}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <section aria-labelledby="th-landing-get" className="pt-10 md:pt-14">
          <Heading id="th-landing-get">{t('therapistLanding.get1', 'Less admin,')} <span className="italic font-light text-[#4b7a63]">{t('therapistLanding.get2', 'not more.')}</span></Heading>
          <ul className="mt-5 grid gap-2.5 md:grid-cols-2">
            {photoCards.map((c) => (
              <li key={c.title} className="relative h-[200px] overflow-hidden rounded-[22px] md:h-[280px]">
                <img src={c.img} alt="" width={1200} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-35% to-[rgba(10,30,22,.88)]" />
                <span className="absolute inset-x-4 bottom-3.5 text-white">
                  <h3 className="font-display text-[21px] leading-tight">{c.title}</h3>
                  <span className="block text-[13px] text-white/90">{c.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[20px] border border-border/70 bg-card p-4 md:p-5">
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-[17px] w-[17px]" /></span>
                <h3 className="mt-2.5 font-sans text-[15px] font-semibold text-foreground">{title}</h3>
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="th-how-it-works" aria-labelledby="th-landing-how" className="scroll-mt-20 pt-10 md:pt-14">
          <Heading id="th-landing-how">{t('therapistLanding.how1', 'Ready in')} <span className="italic font-light text-[#4b7a63]">{t('therapistLanding.how2', 'minutes.')}</span></Heading>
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

      <section aria-labelledby="th-landing-trust" className="mt-10 bg-[#24221e] py-9 text-[#f3efe7] md:mt-14 md:py-12">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <h2 id="th-landing-trust" className="font-display text-[30px] leading-[1.12] tracking-tight md:text-[38px]">
            {t('therapistLanding.trustTitle1', 'Your judgement.')} <span className="italic font-light text-[#d6b378]">{t('therapistLanding.trustTitle2', 'Our safeguards.')}</span>
          </h2>
          <ol className="mt-4 grid gap-3 text-[15px] md:grid-cols-3">
            {trust.map((p, i) => (
              <li key={p} className="flex gap-2.5"><span className="shrink-0 text-[#d6b378]" aria-hidden="true">0{i + 1}</span>{p}</li>
            ))}
          </ol>
          <Link to="/trust" className="mt-4 inline-block text-[14px] text-[#d6b378] underline underline-offset-4">{t('therapistLanding.trustLink', 'Trust Centre')} →</Link>
        </div>
      </section>

      {faq}

      <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <ul className="grid grid-cols-2 gap-2.5 pt-7">
          <li>
            <button type="button" onClick={() => { onAudienceChange('client'); window.scrollTo({ top: 0 }); }} className="block h-full w-full rounded-[20px] border border-border/70 bg-card p-4 text-left hover:bg-muted/30 md:p-5">
              <span className="block font-display text-[19px] text-foreground">{t('therapistLanding.selfTitle', 'Need support yourself?')}</span>
              <span className="mt-1 block text-[13px] text-muted-foreground">{t('therapistLanding.selfBody', 'Theralink is for everyone.')}</span>
              <span className="mt-2.5 block text-[13.5px] font-semibold text-forest">{t('clientLanding.forMe', 'For me')} →</span>
            </button>
          </li>
          <li>
            <Link to="/organisations" className="block h-full rounded-[20px] border border-border/70 bg-card p-4 hover:bg-muted/30 md:p-5">
              <span className="block font-display text-[19px] text-foreground">{t('clientLanding.orgsTitle', 'For organisations')}</span>
              <span className="mt-1 block text-[13px] text-muted-foreground">{t('therapistLanding.orgsBody', 'Group practices and clinics.')}</span>
              <span className="mt-2.5 block text-[13.5px] font-semibold text-forest">{t('clientLanding.seeMore', 'See more')} →</span>
            </Link>
          </li>
        </ul>

        <section aria-labelledby="th-landing-end" className="my-7 rounded-[26px] bg-forest px-5 py-7 text-center text-forest-foreground md:my-10 md:py-10">
          <h2 id="th-landing-end" className="font-display text-[28px] leading-tight md:text-[34px]">{t('therapistLanding.endTitle1', 'Spend your time on therapy,')} <span className="italic font-light text-white/80">{t('therapistLanding.endTitle2', 'not paperwork.')}</span></h2>
          <Link to="/auth?mode=signup" onClick={setIntent} className="mx-auto mt-4 flex h-[54px] max-w-[340px] items-center justify-center rounded-full bg-white text-base font-semibold text-forest hover:bg-white/90">
            {t('therapistLanding.create', 'Create free account')}
          </Link>
          <p className="mt-2.5 text-[13px] opacity-75">{t('therapistLanding.endNote', 'Free to start · No card')}</p>
        </section>
      </div>
    </div>
  );
}
