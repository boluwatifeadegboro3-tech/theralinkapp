import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Minus, Plus } from 'lucide-react';
import heroPhone from '@/assets/landing-hero-forest-phone.webp';
import hero from '@/assets/landing-hero-forest.webp';
import { Footer } from '@/components/Footer';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay, withParts } from '@/i18n/plain';

type Item = { title: string; body: string };

const CLIENT_ITEMS: Item[] = [
  { title: 'Daily check-ins', body: 'Answer a few questions in words. It takes under a minute.' },
  { title: 'Moments for hard moments', body: "Short guided steps for when you feel anxious, low, lonely or can't sleep." },
  { title: 'A toolkit of practical skills', body: 'Exercises you can use in real life.' },
  { title: 'Library and guided programmes', body: 'Plain reads and step-by-step courses.' },
  { title: 'Journal and reflections', body: 'A private place to write.' },
  { title: 'Thera, an AI companion', body: 'Talk something through, any time. It is AI, not a therapist.' },
  { title: 'Professional support when you want it', body: 'Find a therapist here, or invite your own.' },
];

const THERAPIST_ITEMS: Item[] = [
  {
    title: 'Bring your existing clients',
    body: 'Invite clients by email, or share your code or link so they can connect from their own Theralink account.',
  },
  {
    title: 'Support between sessions',
    body: 'See the check-ins, Moments and homework your clients choose to share, so the week does not start from "How was your week?".',
  },
  {
    title: 'Assign homework and see completion',
    body: 'Assign any Theralink tool, Moment, assessment or reading, or an outside link. Preview it before sending and see when it is done.',
  },
  {
    title: 'Prepare for each session',
    body: 'A pre-session brief brings together what a client has logged since you last met.',
  },
  {
    title: 'Clinical workflows in one place',
    body: 'Session notes, validated assessments such as PHQ-9, GAD-7 and DASS-21, and video sessions.',
  },
  {
    title: 'Be found by new clients',
    body: 'A public profile in the Theralink directory. You choose the countries you accept clients from, online or in-person work, and whether you offer a sliding scale.',
  },
];

const LIMITS = [
  'Theralink is not an emergency service. If you are in danger, use Get help, which shows crisis contacts for the country you choose.',
  'Theralink does not diagnose or treat any condition. Assessment scores are indicative and are best read with a qualified professional.',
  'Theralink supports therapy but does not replace it. When you work with a therapist, clinical responsibility stays with them.',
  'Thera is an AI companion. It can get things wrong and is not a clinician.',
  'Your data is encrypted in transit and at rest, protected by access controls, and never used to train AI. You choose what, if anything, to share with a connected therapist.',
];

const link = 'font-semibold text-forest underline underline-offset-4 dark:text-foreground';

/** Folded, but always in the page, so search engines read all of it. */
function Part({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <details className="group border-t border-border first:border-t-0">
      <summary className="flex min-h-[76px] cursor-pointer list-none items-center gap-4 rounded-lg px-1 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <h2 className="font-sans! text-[18px] font-semibold leading-snug text-foreground">{title}</h2>
          <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">{hint}</span>
        </span>
        <Plus className="h-5 w-5 shrink-0 text-muted-foreground group-open:hidden" aria-hidden="true" />
        <Minus className="hidden h-5 w-5 shrink-0 text-muted-foreground group-open:block" aria-hidden="true" />
      </summary>
      <div className="px-1 pb-6 text-[16px] leading-relaxed text-muted-foreground">{children}</div>
    </details>
  );
}

function Items({ items }: { items: Item[] }) {
  const say = useSay();
  return (
    <ul className="space-y-4">
      {items.map(({ title, body }) => (
        <li key={title}>
          <h3 className="font-sans! text-[16px] font-semibold text-foreground">{say(title)}</h3>
          <p>{say(body)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function MentalHealthApp() {
  const say = useSay();
  const { t } = useTranslation('landing');
  usePageMeta({
    title: 'Mental health app for clients and therapists',
    description:
      'What the Theralink mental health app offers: free check-ins, calming tools and guided programmes for clients, and between-session support tools for therapists.',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="landing-theme flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        <section aria-labelledby="mha-heading" className="on-photo relative isolate overflow-hidden text-white">
          <picture>
            <source media="(max-width: 767px)" srcSet={heroPhone} />
            <img src={hero} alt="" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          </picture>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.45),rgba(18,38,31,.35)_35%,rgba(18,38,31,.92))]" />
          <div className="mx-auto flex min-h-[480px] max-w-[1100px] flex-col px-6 pb-8 pt-5 md:min-h-[560px] md:px-10 md:pb-14">
            <nav className="flex items-center justify-between" aria-label={t('organisationsPage.v2.navLabel', 'Main')}>
              <Link to="/" className="inline-flex min-h-11 items-center font-display text-[24px] tracking-tight text-white">Theralink</Link>
              <Link to="/auth" className="inline-flex min-h-11 items-center px-1 text-[16px] font-semibold text-white hover:underline">{t('organisationsPage.v2.signIn', 'Sign in')}</Link>
            </nav>
            <div className="mt-auto max-w-[640px] pt-20">
              <h1 id="mha-heading" className="font-display text-[34px] leading-[1.14] md:text-[52px]">{say('The mental health app for hard days and better ones')}</h1>
              <p className="mt-3 text-[17px] leading-relaxed md:text-[19px]">{say('On your own, with a therapist, or through work.')}</p>
            </div>
          </div>
        </section>

        {/* One level down: the app widens any width-capped block placed directly in a page. */}
        <div>
          <div className="mx-auto max-w-[720px] px-6 pb-14 pt-6 md:pb-20 md:pt-10">
            <Link to="/onboarding" className="flex min-h-14 items-center justify-center rounded-full bg-forest px-6 py-3 text-center text-[17px] font-semibold leading-snug text-forest-foreground hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{say('Start free')}</Link>
            <div className="mt-4">
              <Part title={say('For you')} hint={say('Check-ins, Moments, exercises, reads and Thera. Free.')}>
                <Items items={CLIENT_ITEMS} />
              </Part>
              <Part title={say('For therapists')} hint={say('Support clients between sessions')}>
                <Items items={THERAPIST_ITEMS} />
                <p className="mt-5">
                  {withParts(say('Your clients pay nothing to join you, check in or message you. Session fees are yours to set. You can start free. <link>See therapist pricing</link>.'), { link: (words) => <Link to="/become-therapist#pricing" className={link}>{words}</Link> })}
                </p>
              </Part>
              <Part title={say('For organisations')} hint={say('Support for your people')}>
                <p>{say('You see who has joined and how many use Theralink each week. Never what anyone wrote, or how they feel.')}</p>
                <p className="mt-3"><Link to="/organisations" className={link}>{say('Theralink for organisations')}</Link></p>
              </Part>
              <Part title={say('What Theralink is not')} hint={say('Not an emergency service, and not a diagnosis')}>
                <ul className="space-y-3">{LIMITS.map((text) => <li key={text}>{say(text)}</li>)}</ul>
                <p className="mt-5">
                  {withParts(say('Read more: <help>Get help</help>, <security>Security and privacy</security>, <evidence>Clinical evidence</evidence> and <ai>AI transparency</ai>.'), { help: (words) => <Link to="/get-help" className={link}>{words}</Link>, security: (words) => <Link to="/security-privacy" className={link}>{words}</Link>, evidence: (words) => <Link to="/clinical-evidence" className={link}>{words}</Link>, ai: (words) => <Link to="/ai-transparency" className={link}>{words}</Link> })}
                </p>
              </Part>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
