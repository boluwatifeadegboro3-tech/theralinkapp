import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight, BookOpen, CircleCheck, HeartHandshake, LifeBuoy, MessageCircle, Target, TrendingUp, UserSearch, Users, Wrench,
  type LucideIcon,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { momentImageForPath } from '@/lib/momentImages';
import heroPhoto from '@/assets/auth-misty-river.webp';

/** "How do you feel right now?" tiles: each opens the matching Moment. */
const FEELINGS: { key: string; fallback: string; to: string }[] = [
  { key: 'anxious', fallback: 'Anxious', to: '/moments/anxious' },
  { key: 'overwhelmed', fallback: 'Overwhelmed', to: '/moments/overwhelmed' },
  { key: 'low', fallback: 'Low', to: '/moments/low' },
  { key: 'lonely', fallback: 'Lonely', to: '/moments/lonely' },
  { key: 'overthinking', fallback: 'Overthinking', to: '/moments/overthinking' },
  { key: 'hardOnMyself', fallback: 'Hard on myself', to: '/moments/too-hard-on-yourself' },
];

type Feature = { key: string; icon: LucideIcon; to: string; title: string; body: string };
type Group = { key: string; title: string; items: Feature[] };

const GROUPS: Group[] = [
  {
    key: 'everyDay', title: 'Every day', items: [
      { key: 'checkIn', icon: CircleCheck, to: '/check-in', title: 'Check-in', body: "Write what's on your mind. About a minute." },
      { key: 'focus', icon: Target, to: '/focus/steps', title: "Today's focus", body: 'Two or three small steps chosen for you' },
      { key: 'thera', icon: MessageCircle, to: '/thera', title: 'Talk to Thera', body: 'Think it through, any time' },
    ],
  },
  {
    key: 'hardMoments', title: 'Hard moments', items: [
      { key: 'moments', icon: HeartHandshake, to: '/moments', title: 'Moments', body: "Short, practical steps for what you're facing" },
      { key: 'getHelp', icon: LifeBuoy, to: '/get-help', title: 'Get help now', body: 'Crisis lines for your country' },
    ],
  },
  {
    key: 'learn', title: 'Learn and practise', items: [
      { key: 'library', icon: BookOpen, to: '/library', title: 'Library and courses', body: 'Short reads and step-by-step courses' },
      { key: 'toolkit', icon: Wrench, to: '/toolkit', title: 'Toolkit', body: 'Exercises from CBT, ACT and DBT' },
    ],
  },
  {
    key: 'people', title: 'People and progress', items: [
      { key: 'findTherapist', icon: UserSearch, to: '/find-support', title: 'Find a therapist', body: 'Verified therapists, only if you want one' },
      { key: 'circles', icon: Users, to: '/circles', title: 'Peer circles', body: 'Small, moderated groups' },
      { key: 'progress', icon: TrendingUp, to: '/progress', title: 'Progress', body: "What's changing, and what helps" },
    ],
  },
];

const SECTION_LABEL = 'mx-1 mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';

export default function AppGuide() {
  const { t } = useTranslation('common');
  const g = (key: string, fallback: string) => t(`appGuidePage.v2.${key}`, fallback);
  usePageMeta({
    title: t('appGuidePage.meta.title'),
    description: t('appGuidePage.meta.description'),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
        <main className="flex-1 pb-10">
          <PhotoHeader
            image={heroPhoto}
            kicker={g('kicker', 'App guide')}
            title={g('title', 'How Theralink works')}
            subtitle={g('subtitle', 'Free and private. With or without a therapist.')}
            back={{ fallback: '/dashboard', label: t('nav.back', 'Back') }}
          />

          <div className="mx-auto max-w-3xl px-5 pt-6">
            <section aria-labelledby="guide-feel-heading">
              <h2 id="guide-feel-heading" className={SECTION_LABEL}>{g('feelHeading', 'How do you feel right now?')}</h2>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {FEELINGS.map((f) => (
                  <li key={f.key}>
                    <Link
                      to={f.to}
                      className="relative block h-24 overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-28"
                    >
                      <img src={momentImageForPath(f.to)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-forest/85" aria-hidden="true" />
                      <span className="absolute inset-x-2.5 bottom-2 text-sm font-semibold leading-tight text-primary-foreground">
                        {g(`feelings.${f.key}`, f.fallback)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="guide-all-heading" className="mt-8">
              <h2 id="guide-all-heading" className={SECTION_LABEL}>{g('allHeading', 'Everything in the app')}</h2>
              <div className="grid gap-x-4 md:grid-cols-2">
                {GROUPS.map((group) => (
                  <div key={group.key} className="mt-3">
                    <h3 className="mx-1 mb-1.5 font-sans text-sm font-semibold text-forest">{g(`groups.${group.key}`, group.title)}</h3>
                    <ul className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border/70">
                      {group.items.map((item) => (
                        <li key={item.key}>
                          <Link
                            to={item.to}
                            className="flex items-center gap-3.5 p-4 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/10" aria-hidden="true">
                              <item.icon className="h-5 w-5 text-forest" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-semibold text-foreground">{g(`items.${item.key}.title`, item.title)}</span>
                              <span className="block text-sm text-muted-foreground">{g(`items.${item.key}.body`, item.body)}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <Link
              to="/get-help"
              className="mt-7 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-foreground">{g('crisisPrompt', 'In danger right now?')}</span>
              <span className="ml-auto inline-flex items-center gap-1 font-semibold text-forest">
                {g('crisisLink', 'Get help now')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
