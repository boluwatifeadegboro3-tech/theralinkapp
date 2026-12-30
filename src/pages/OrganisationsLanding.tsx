import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { usePageMeta } from '@/hooks/usePageMeta';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { LazySection } from '@/components/LazySection';
import { useSay, withEmphasis } from '@/i18n/plain';
import heroImg from '@/assets/landing-organisations.jpg';

const Footer = lazyWithRetry(() => import('@/components/Footer').then(m => ({ default: m.Footer })), { firstScreenTextOnly: true });

const SETUP = '/enterprise/setup';
const JOIN = '/auth?mode=signup&redirect=%2Fenterprise%2Fsetup%3Fjoin%3D1';
const heading = 'font-display text-[30px] leading-[1.14] md:text-[40px]';

/** The public page for organisations: what people get, what stays private, the price. Bigger plans are shown in setup. */
export default function OrganisationsLanding() {
  const { t } = useTranslation('landing');
  const say = useSay();
  usePageMeta({
    title: t('organisationsPage.metaTitle', 'Theralink for organisations'),
    description: t('organisationsPage.metaDescription', 'Private, structured mental wellbeing support for universities and workplaces, connected to professional care.'),
  });
  const k = (key: string, fallback: string) => t(`organisationsPage.v2.${key}`, fallback);
  const setUp = t('organisationsPage.ctaPrimary', 'Set up your organisation');

  const GET = [
    { title: k('getMomentTitle', 'Help in the moment'), body: say('Short guided steps for stress, panic, conflict or a sleepless night.') },
    { title: say('Something for every day'), body: say('Check-ins, a journal, exercises and plain reads.') },
    { title: say('A real person'), body: say('A way to a licensed therapist, and local crisis lines.') },
  ];

  return (
    <div className="landing-theme flex min-h-screen flex-col bg-background [&_em]:text-inherit!">
      <main className="flex-1">
        <section aria-labelledby="org-hero" className="on-photo relative isolate overflow-hidden text-white">
          <img src={heroImg} alt="" width={1600} height={1104} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.5),rgba(18,38,31,.5)_35%,rgba(18,38,31,.95))]" />
          <div className="mx-auto flex min-h-[660px] max-w-[1100px] flex-col px-6 pb-7 pt-5 md:min-h-[700px] md:px-10 md:pb-16">
            <nav className="flex items-center justify-between" aria-label={k('navLabel', 'Main')}>
              <Link to="/" className="inline-flex min-h-11 items-center font-display text-[24px] tracking-tight text-white">Theralink</Link>
              <Link to="/auth" className="inline-flex min-h-11 items-center px-1 text-[16px] font-semibold text-white hover:underline">{k('signIn', 'Sign in')}</Link>
            </nav>
            <div className="mt-auto max-w-[620px] pt-24">
              <h1 id="org-hero" className="font-display text-[38px] leading-[1.12] md:text-[58px]">
                {k('headingA', 'Wellbeing support your people')} <em>{k('headingB', 'will actually use.')}</em>
              </h1>
              <p className="mt-4 text-[18px] leading-relaxed">{say('Help for hard moments, any time of day, and a way to a real therapist.')}</p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
                <Link to={SETUP} className="inline-flex min-h-14 items-center justify-center rounded-full bg-white px-6 py-3 leading-snug text-center text-[17px] font-semibold text-[#1f4736] hover:bg-white/90">{setUp}</Link>
                <Link to={JOIN} className="inline-flex min-h-12 items-center justify-center px-2 text-center text-[16px] font-semibold text-white hover:underline">{k('ctaJoin', 'I have an invite code')}</Link>
              </div>
            </div>
          </div>
        </section>

        {/* One level down: the app widens any width-capped block placed directly in a page. */}
        <div>
        <div className="mx-auto max-w-[1100px]">
          <section aria-labelledby="org-get" className="px-6 pt-12 md:px-10 md:pt-20">
            <h2 id="org-get" className={`${heading} text-foreground`}>{withEmphasis(say('What your <em>people</em> get'))}</h2>
            <ul className="mt-6 md:grid md:grid-cols-3 md:gap-10">
              {GET.map(({ title, body }) => (
                <li key={title} className="border-t border-border py-5">
                  <h3 className="font-sans! text-[18px] font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-[16px] leading-relaxed text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="org-privacy" className="px-4 pt-8 md:px-10 md:pt-14">
            <div className="rounded-[26px] bg-forest px-6 py-8 text-forest-foreground md:p-12">
              <h2 id="org-privacy" className={heading}>{withEmphasis(say('What they write <em>stays theirs.</em>'))}</h2>
              <p className="mt-3.5 max-w-[560px] text-[17px] leading-relaxed">{say('You see who has joined and how many use Theralink each week. Never what anyone wrote, or how they feel.')}</p>
              <Link to="/security-privacy" className="mt-3 inline-flex min-h-11 items-center text-[16px] font-semibold underline underline-offset-4">{k('privacyLink', 'Security and privacy overview')}</Link>
            </div>
          </section>

          <section aria-labelledby="org-price" className="px-6 pb-14 pt-12 md:px-10 md:pb-24 md:pt-20">
            <h2 id="org-price" className={`${heading} text-foreground`}>{say('From £99 a month')}</h2>
            <p className="mt-2.5 max-w-[560px] text-[17px] leading-relaxed text-muted-foreground">{say('For 10 people. Set up in minutes, invite everyone with one code, cancel any time.')}</p>
            <Link to={SETUP} className="mt-6 flex min-h-14 items-center justify-center rounded-full bg-forest px-6 py-3 leading-snug text-center text-[17px] font-semibold text-forest-foreground hover:bg-forest/90 sm:inline-flex">{setUp}</Link>
            <p className="mt-5 text-center text-[14px] leading-relaxed text-muted-foreground sm:text-left">{k('notEmergency', 'Theralink is not an emergency service. Members always see local crisis lines.')}</p>
          </section>
        </div>
        </div>
      </main>
      <LazySection minHeight={240} rootMargin="400px 0px"><Footer /></LazySection>
    </div>
  );
}
