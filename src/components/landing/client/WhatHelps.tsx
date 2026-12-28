import type { CSSProperties, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, MessageCircle, Video } from 'lucide-react';
import { cn } from '@/lib/utils';
import lake from '@/assets/auth-forest-lake.webp';
import path from '@/assets/topic-grounding.webp';
import valley from '@/assets/home-valley.webp';

const CARD = 'tl-reveal relative isolate flex min-h-[270px] flex-col overflow-hidden rounded-[28px] px-6 pt-7 md:min-h-[500px]';

/** A phone rising from the bottom of a card. Only a picture of the app, so it is hidden from screen readers. */
function Phone({ photo, title, children }: { photo: string; title: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="mx-auto mt-auto w-full max-w-[264px] pt-7">
      <div className="overflow-hidden rounded-t-[34px] border-[7px] border-b-0 border-[#1b2420] bg-[#f7f3ee] px-2.5 pt-2.5 text-[#2c2a24] shadow-[0_18px_40px_rgba(20,40,30,.18)]">
        <div className="relative isolate flex h-[104px] items-end overflow-hidden rounded-[18px] p-3.5">
          <img src={photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-[rgba(10,30,22,.78)]" />
          <span className="font-display text-[20px] leading-tight text-white">{title}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** What is inside Theralink, shown rather than described: help now, help today, and a therapist. */
export function WhatHelps() {
  const { t, i18n } = useTranslation('landing');
  // Any Tuesday at six in the evening, written the way the reader's language writes it.
  const session = new Intl.DateTimeFormat(i18n.language, { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 6, 18, 0));
  const steps = [
    { text: t('clientLanding.peekStep1', 'Write down what worries you most'), state: 'done' },
    { text: t('clientLanding.peekStep2', '10 minutes outside'), state: 'next' },
    { text: t('clientLanding.peekStep3', 'Message someone you trust'), state: 'later' },
  ];
  const words = (title: string, body: string, onPhoto = false) => (
    <>
      <h3 className={cn('text-balance font-display text-[27px] leading-[1.15] tracking-tight', onPhoto ? 'text-white' : 'text-[#1f4736]')}>{title}</h3>
      <p className={cn('mt-2 text-[16.5px] leading-relaxed', onPhoto ? 'text-white/95' : 'text-[#3c4a42]')}>{body}</p>
    </>
  );

  return (
    <section id="how-it-works" aria-labelledby="landing-helps" className="scroll-mt-20 pt-16 md:pt-28">
      <h2 id="landing-helps" className="tl-reveal font-display text-[36px] leading-[1.1] tracking-tight text-foreground md:text-[48px]">
        {t('clientLanding.helps1', "Here's what")} <span className="italic font-light text-[#4b7a63]">{t('clientLanding.helps2', 'helps.')}</span>
      </h2>
      <ul className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
        <li className={CARD}>
          <img src={lake} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,30,22,.82),rgba(10,30,22,.62)_42%,rgba(10,30,22,.05)_75%)]" />
          {words(t('clientLanding.helpNow', "When it's too much"), t('clientLanding.helpNowBody', 'Help for the next few minutes, day or night.'), true)}
        </li>
        <li style={{ '--i': 1 } as CSSProperties} className={cn(CARD, 'bg-[#f7e8cb]')}>
          {words(t('clientLanding.helpToday', 'For today'), t('clientLanding.helpTodayBody', "A few small things to do, chosen around what you're going through."))}
          <Phone photo={path} title={t('clientLanding.peekSteps', "Today's steps")}>
            <div className="space-y-2 pb-4 pt-2.5">
              {steps.map(({ text, state }) => (
                <div key={state} className={cn('flex items-center gap-2.5 rounded-[14px] px-3 py-2.5', state === 'next' ? 'bg-[#d5e4db]' : 'bg-white')}>
                  <span className="min-w-0 flex-1">
                    {state !== 'later' && <span className="block text-[11px] font-semibold text-[#3d6a54]">{state === 'done' ? t('clientLanding.peekDone', 'Done') : t('clientLanding.peekNext', 'Next')}</span>}
                    <span className="block font-display text-[14px] leading-snug">{text}</span>
                  </span>
                  <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border', state === 'done' ? 'border-[#1f4736] bg-[#1f4736] text-white' : 'border-[#1f4736]/50')}>{state === 'done' && <Check className="h-3.5 w-3.5" />}</span>
                </div>
              ))}
            </div>
          </Phone>
        </li>
        <li style={{ '--i': 2 } as CSSProperties} className={cn(CARD, 'bg-[#dfe9e2]')}>
          {words(t('clientLanding.helpWith', 'With your therapist'), t('clientLanding.helpWithBody', 'Sessions, messages and your plan in one place. Bring your own, or find one here.'))}
          <Phone photo={valley} title="Dr Ama Owusu">
            <div className="mt-2.5 rounded-[18px] bg-[#1f4736] p-3.5 text-white">
              <span className="block text-[12px] font-semibold text-[#c9dfd2]">{t('clientLanding.peekSession', 'Next session')}</span>
              <span className="mt-1 block font-display text-[18px] leading-tight">{session}</span>
              <span className="mt-2 flex items-center gap-1.5 text-[13px]"><Video className="h-3.5 w-3.5 shrink-0" />{t('clientLanding.peekVideo', 'Video call')}</span>
            </div>
            <div className="mb-5 mt-2.5 flex items-center justify-center gap-2 rounded-full bg-white py-3 text-[14px] font-semibold text-[#1f4736]"><MessageCircle className="h-4 w-4 shrink-0" />{t('clientLanding.peekMessage', 'Message')}</div>
          </Phone>
        </li>
      </ul>
    </section>
  );
}
