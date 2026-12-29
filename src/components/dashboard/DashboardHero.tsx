import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { HOME_ACTION, TalkIcon, WriteIcon } from '@/components/dashboard/HomeIcons';
import { CalmNowButton } from '@/components/calm/CalmNowButton';
import heroPhoto from '@/assets/landing-hero-forest.webp';

function greetingFor(t: TFunction): string {
  const h = new Date().getHours();
  if (h < 12) return t('heroGreeting.goodMorning');
  if (h < 17) return t('heroGreeting.goodAfternoon');
  return t('heroGreeting.goodEvening');
}

/**
 * Home opens on a photo: the date, the greeting, and the three things anyone
 * carrying something can do right away (talk, write, calm down).
 */
export function DashboardHero({ nickname }: { nickname: string | null }) {
  const { t, i18n } = useTranslation('dashboard');
  const date = new Intl.DateTimeFormat(i18n.language || undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <section aria-labelledby="dashboard-greeting" className="on-photo relative isolate -mx-5 -mt-3 overflow-hidden text-white sm:-mx-6 md:mx-0 md:mt-4 md:rounded-[28px]">
      <img src={heroPhoto} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,24,18,.28),rgba(8,24,18,.6)_28%,rgba(8,24,18,.64)_60%,rgba(10,30,22,.9))]" />
      <div className="flex min-h-[270px] flex-col justify-end px-5 pb-4 pt-10 sm:px-6 md:min-h-[320px] md:px-7 md:pb-6">
        <p className="font-sans text-[15px] font-medium text-white">{date}</p>
        <h1 id="dashboard-greeting" className="mt-1.5 break-words font-display text-[32px] leading-[1.08] tracking-tight md:text-[40px]">
          <span className="sr-only">{t('heroGreeting.srDashboard')}</span>
          {greetingFor(t)}{nickname ? <>, <span className="italic font-light">{nickname}.</span></> : null}
        </h1>
        <div data-tour="let-it-out" className="mt-5 grid max-w-xl grid-cols-3 divide-x divide-card-border overflow-hidden rounded-3xl bg-[#fdfbf7] shadow-lg shadow-black/20 rtl:divide-x-reverse">
          <Link to="/thera" className={HOME_ACTION}>
            <TalkIcon />
            {t('dashboardPage.letItOut.talk', 'Talk it through')}
          </Link>
          <Link to="/journal/new" className={HOME_ACTION}>
            <WriteIcon />
            {t('dashboardPage.letItOut.write', 'Write it out')}
          </Link>
          <div data-tour="calm-now" className="flex">
            <CalmNowButton variant="bar" />
          </div>
        </div>
      </div>
    </section>
  );
}
