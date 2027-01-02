import type { CSSProperties, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import lake from '@/assets/auth-forest-lake.webp';
import meadow from '@/assets/landing-forest.webp';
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

/** What a therapist gets, shown rather than described: before, between and around sessions. The client in the pictures is made up. */
export function WhatTherapistsGet() {
  const { t, i18n } = useTranslation('landing');
  const session = new Intl.DateTimeFormat(i18n.language, { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 6, 18, 0));
  const words = (title: string, body: string, onPhoto = false) => (
    <>
      <h3 className={cn('text-balance font-display text-[27px] leading-[1.15] tracking-tight', onPhoto ? 'text-white' : 'text-[#1f4736]')}>{title}</h3>
      <p className={cn('mt-2 text-[16.5px] leading-relaxed', onPhoto ? 'text-white/95' : 'text-[#3c4a42]')}>{body}</p>
    </>
  );

  return (
    <section id="how-it-works" aria-labelledby="th-landing-get" className="scroll-mt-20 pt-16 md:pt-28">
      <h2 id="th-landing-get" className="tl-reveal font-display text-[36px] leading-[1.1] tracking-tight text-foreground md:text-[48px]">
        {t('therapistLanding.ready1', 'Walk in prepared.')} <span className="italic font-light text-[#4b7a63] dark:text-sage">{t('therapistLanding.ready2', 'Finish on time.')}</span>
      </h2>
      <ul className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
        <li className={cn(CARD, 'bg-[#dfe9e2]')}>
          {words(t('therapistLanding.before', 'Before the session'), t('therapistLanding.beforeBody', 'A short brief, ready when you are.'))}
          <Phone photo={valley} title="Ella Morgan">
            <div className="mb-4 mt-2.5 rounded-[18px] bg-[#1f4736] p-3.5 text-white">
              <span className="block text-[12px] font-semibold text-[#c9dfd2]">{session}</span>
              <span className="mt-1.5 block font-display text-[16px] leading-snug">{t('therapistLanding.peekBrief', 'A hard start to the week, then steadier. Said no at work for the first time.')}</span>
            </div>
          </Phone>
        </li>
        <li style={{ '--i': 1 } as CSSProperties} className={cn(CARD, 'bg-[#f7e8cb]')}>
          {words(t('therapistLanding.between', 'Between sessions'), t('therapistLanding.betweenBody', 'See what they choose to share. Send a practice, and Theralink reminds them.'))}
          <Phone photo={path} title={t('therapistLanding.peekShared', 'Shared with you')}>
            <div className="space-y-2 pb-4 pt-2.5">
              {[
                { kind: t('therapistLanding.peekCheckIn', 'Check-in'), line: t('therapistLanding.peekCheckInLine', 'My voice shook, but I said it.') },
                { kind: t('therapistLanding.peekPractice', 'Practice you sent'), line: t('therapistLanding.peekPracticeLine', 'Done. It gave the day an end.') },
              ].map((row) => (
                <div key={row.kind} className="rounded-[14px] bg-white px-3 py-2.5">
                  <span className="block text-[11px] font-semibold text-[#3d6a54]">{row.kind}</span>
                  <span className="block font-display text-[14px] leading-snug">{row.line}</span>
                </div>
              ))}
            </div>
          </Phone>
        </li>
        <li style={{ '--i': 2 } as CSSProperties} className={CARD}>
          <img src={lake} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,30,22,.82),rgba(10,30,22,.66)_45%,rgba(10,30,22,.3))]" />
          {words(t('therapistLanding.paid', 'Paid before you meet'), t('therapistLanding.paidBody', 'Clients pay when they book. The money goes to your own account.'), true)}
          <Phone photo={meadow} title={t('therapistLanding.peekBooked', 'Session booked')}>
            <div className="mb-4 mt-2.5 rounded-[14px] bg-white p-3">
              <span className="block font-display text-[16px] leading-snug">Ella Morgan</span>
              <span className="mt-0.5 block text-[12.5px] text-[#55625b]">{session}</span>
              <span className="mt-2.5 flex items-center gap-1.5 border-t border-[#e7e1d8] pt-2.5 text-[13px] font-semibold text-[#1f4736]"><CheckCircle2 className="h-4 w-4" />{t('therapistLanding.peekPaid', 'Paid')}</span>
            </div>
          </Phone>
        </li>
      </ul>
    </section>
  );
}
