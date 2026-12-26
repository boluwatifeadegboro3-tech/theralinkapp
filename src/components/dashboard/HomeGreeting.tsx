import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

/** Home opens on one calm line: the date and the greeting, or a welcome on the first day. */
export function HomeGreeting({ nickname, firstDay = false, children }: { nickname: string | null; firstDay?: boolean; children?: ReactNode }) {
  const { t, i18n } = useTranslation('dashboard');
  const say = useSay();
  const h = new Date().getHours();
  const greeting = firstDay ? say('Welcome') : t(h < 12 ? 'heroGreeting.goodMorning' : h < 17 ? 'heroGreeting.goodAfternoon' : 'heroGreeting.goodEvening');
  const date = new Intl.DateTimeFormat(i18n.language || undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return (
    <header className="pt-5 md:pt-8">
      {!firstDay && <p className="text-[13.5px] text-muted-foreground">{date}</p>}
      <h1 id="dashboard-greeting" className="mt-1 break-words font-display text-[32px] font-normal leading-[1.15] tracking-tight text-foreground md:text-[40px]">
        {greeting}{nickname ? <>, <em className="font-normal text-primary">{nickname}.</em></> : '.'}
      </h1>
      {children}
    </header>
  );
}
