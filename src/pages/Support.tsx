import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Wind,
  NotebookPen,
  MessageCircle,
  Compass,
  HeartHandshake,
  Phone,
  ArrowRight,
} from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useWellbeingAreas, type AreaKey } from '@/hooks/useWellbeingAreas';
import { useActiveGoal, goalAreaLabel } from '@/hooks/useWellbeingGoal';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const BG = 'hsl(var(--cream))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

interface SelfRoute {
  key: string;
  title: string;
  body: string;
  to: string;
  icon: typeof Wind;
  reason: string;
}

const ROUTES: Record<string, SelfRoute> = {
  ground: {
    key: 'ground',
    title: 'Steady yourself now',
    body: 'A short guided reset for when everything feels like too much.',
    to: '/moments/overwhelmed',
    icon: Wind,
    reason: 'For moments of high stress',
  },
  journal: {
    key: 'journal',
    title: 'Write it out',
    body: 'Put what is going on into words, privately, with a prompt to start you off.',
    to: '/journal',
    icon: NotebookPen,
    reason: 'Helps when thoughts keep looping',
  },
  thera: {
    key: 'thera',
    title: 'Talk it through with Thera',
    body: 'A private conversation that remembers what you have been working on.',
    to: '/thera',
    icon: MessageCircle,
    reason: 'For thinking out loud',
  },
  tools: {
    key: 'tools',
    title: 'Practical tools',
    body: 'Grounding, breathing, thought challenges and more — pick what fits.',
    to: '/tools',
    icon: Compass,
    reason: 'Skills you can use anytime',
  },
  tracks: {
    key: 'tracks',
    title: 'Guided tracks',
    body: 'Short lessons that build one skill at a time over a few weeks.',
    to: '/tracks',
    icon: Compass,
    reason: 'For steady, longer-term change',
  },
  checkin: {
    key: 'checkin',
    title: 'Check in',
    body: 'Two minutes to record how today has been, so your support can adjust.',
    to: '/check-in',
    icon: NotebookPen,
    reason: 'We learn from every check-in',
  },
  focus: {
    key: 'focus',
    title: "Today's focus",
    body: 'The small steps chosen for you today, based on what you told us.',
    to: '/dashboard',
    icon: Compass,
    reason: 'Built from your recent check-ins',
  },
};

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <p className="text-[11px] uppercase tracking-[0.14em] mb-1" style={{ color: MUTED }}>
        {eyebrow}
      </p>
      <h2
        className="text-[19px] mb-3"
        style={{ color: INK, fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function RouteCard({ route }: { route: SelfRoute }) {
  const Icon = route.icon;
  return (
    <Link to={route.to} className="block rounded-2xl p-4" style={CARD}>
      <div className="flex items-start gap-3">
        <span
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: '#f2efe8', color: INK_SOFT }}
        >
          <Icon className="w-4 h-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-semibold" style={{ color: INK }}>
            {route.title}
          </p>
          <p className="text-[13px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
            {route.body}
          </p>
          <p className="text-[11.5px] mt-1.5" style={{ color: MUTED }}>
            {route.reason}
          </p>
        </div>
        <ArrowRight className="w-4 h-4 shrink-0 mt-1" style={{ color: MUTED }} />
      </div>
    </Link>
  );
}

export default function Support() {
  const { t } = useTranslation('dashboard');
  usePageMeta({
    title: 'Support | Theralink',
    description:
      'Support that fits where you are right now — things you can do yourself, professional support, and urgent help if you need it.',
  });

  const { data: areas } = useWellbeingAreas('7d');
  const { data: goal } = useActiveGoal();
  const { hasTherapist } = useLinkedTherapist();

  const byKey = areas?.byKey;
  const valueOf = (k: AreaKey) => byKey?.[k]?.current ?? null;

  const stress = valueOf('stress');
  const mood = valueOf('mood');
  const manage = valueOf('manageability');

  // Signs of significant distress: repeated very low mood or very low
  // ability to cope in the last 7 days.
  const urgent =
    (mood !== null && mood <= 2.5) ||
    (manage !== null && manage <= 2.5) ||
    (byKey?.mood?.difficultDays ?? 0) >= 4;

  // Band the support by how the person is actually doing, so someone who is
  // steady gets maintenance rather than the same "level one" list as someone
  // who is struggling.
  const known = [mood, manage, stress].filter((v): v is number => v !== null);
  const avg = known.length ? known.reduce((a, b) => a + b, 0) / known.length : null;
  const band: 'struggling' | 'mixed' | 'steady' | 'unknown' = urgent
    ? 'struggling'
    : avg === null
      ? 'unknown'
      : avg <= 4.5
        ? 'struggling'
        : avg < 6.5
          ? 'mixed'
          : 'steady';

  const bandCopy = {
    struggling: {
      eyebrow: 'Right now',
      title: 'Steadying things today',
      intro: 'Your recent check-ins have been heavy, so these start with settling your body before anything else.',
    },
    mixed: {
      eyebrow: 'Right now',
      title: 'Lifting where it is dragging',
      intro: 'Some parts are working and some are not. These target the areas pulling your score down.',
    },
    steady: {
      eyebrow: 'Right now',
      title: 'Holding onto where you are',
      intro: 'Things look reasonably steady. These help you keep it that way and build a little further.',
    },
    unknown: {
      eyebrow: 'Right now',
      title: 'Things you can do yourself',
      intro: 'A few check-ins will let Theralink shape this around you.',
    },
  }[band];

  const picks: SelfRoute[] = [];
  const add = (r: SelfRoute) => {
    if (!picks.find((p) => p.key === r.key)) picks.push(r);
  };

  if (band === 'struggling') {
    add(ROUTES.ground);
    add(ROUTES.thera);
    if (mood !== null && mood <= 5.5) add(ROUTES.journal);
    add(ROUTES.focus);
    add(ROUTES.tools);
  } else if (band === 'mixed') {
    if (stress !== null && stress <= 4.5) add(ROUTES.ground);
    add(
      goal
        ? { ...ROUTES.focus, reason: `Chosen around your focus on ${goalAreaLabel(t, goal.area_key).toLowerCase()}` }
        : ROUTES.focus,
    );
    add(ROUTES.journal);
    add(ROUTES.thera);
    add(ROUTES.tools);
    add(ROUTES.tracks);
  } else if (band === 'steady') {
    add({ ...ROUTES.checkin, reason: 'Keeps the picture accurate while things are good' });
    add({ ...ROUTES.tracks, reason: 'A good time to build a skill while you have capacity' });
    add({ ...ROUTES.journal, reason: 'Notice what has been working, so you can repeat it' });
    add(ROUTES.tools);
  } else {
    add(ROUTES.checkin);
    add(ROUTES.focus);
    add(ROUTES.thera);
    add(ROUTES.tools);
  }
  if (!areas?.hasAnyCheckIn) add(ROUTES.checkin);

  return (
    <div className="min-h-screen pb-28" style={{ background: BG }}>
      <DesktopShell>
      <div className="max-w-2xl mx-auto lg:mx-0 px-4 pt-4">
        <SmartBackButton />

        <header className="mt-3 mb-7">
          <h1
            className="text-[27px] leading-tight"
            style={{ color: INK, fontFamily: "'Cormorant Garamond', serif" }}
          >
            Support
          </h1>
          <p className="text-[14px] mt-2 leading-relaxed" style={{ color: INK_SOFT }}>
            {bandCopy.intro}
          </p>
        </header>

        {urgent && (
          <div
            className="rounded-2xl p-4 mb-8"
            style={{ background: '#fdf1ec', border: '1px solid #f0cfc0' }}
          >
            <p className="text-[14.5px] font-semibold" style={{ color: '#8a3d20' }}>
              Things have looked heavy this week
            </p>
            <p className="text-[13.5px] mt-1 leading-relaxed" style={{ color: '#7a4a35' }}>
              Your recent check-ins have been consistently low. You do not have to hold that on your
              own — urgent support is available any time of day.
            </p>
            <Link
              to="/get-help"
              className="inline-flex items-center gap-2 mt-3 rounded-full px-4 py-2 text-[13px] font-semibold"
              style={{ background: '#8a3d20', color: '#fff' }}
            >
              <Phone className="w-3.5 h-3.5" />
              Get urgent help now
            </Link>
          </div>
        )}

        <Section eyebrow={bandCopy.eyebrow} title={bandCopy.title}>
          <div className="space-y-2.5">
            {picks.map((r) => (
              <RouteCard key={r.key} route={r} />
            ))}
          </div>
        </Section>


        <Section eyebrow="With someone" title="Working with a professional">
          <div className="rounded-2xl p-4" style={CARD}>
            <div className="flex items-start gap-3">
              <span
                className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: '#f2efe8', color: INK_SOFT }}
              >
                <HeartHandshake className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                {hasTherapist ? (
                  <>
                    <p className="text-[14.5px] font-semibold" style={{ color: INK }}>
                      Your therapist
                    </p>
                    <p className="text-[13px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
                      Send a message, share how you have been, or look at what is coming up next.
                    </p>
                    <Link
                      to="/my-therapist"
                      className="inline-flex items-center gap-1.5 mt-3 text-[13px] font-semibold"
                      style={{ color: '#2d4a3a' }}
                    >
                      Go to your therapist <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="text-[14.5px] font-semibold" style={{ color: INK }}>
                      Find a therapist
                    </p>
                    <p className="text-[13px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
                      Browse verified therapists on Theralink, or search the UK professional
                      registers. Therapy stays optional — Theralink works either way.
                    </p>
                    <div className="flex flex-wrap gap-3 mt-3">
                      <Link
                        to="/therapists"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold"
                        style={{ color: '#2d4a3a' }}
                      >
                        Browse therapists <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/find-support"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold"
                        style={{ color: INK_SOFT }}
                      >
                        Other ways to find support
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Section>

        <Section eyebrow="If it gets urgent" title="If you need help urgently">
          <div className="rounded-2xl p-4" style={CARD}>
            <p className="text-[13.5px] leading-relaxed" style={{ color: INK_SOFT }}>
              Theralink is not an emergency service. If you are in crisis, thinking about harming
              yourself, or someone is at immediate risk, there are people available right now.
            </p>
            <Link
              to="/get-help"
              className="inline-flex items-center gap-2 mt-3 rounded-full px-4 py-2 text-[13px] font-semibold"
              style={{ background: '#2d4a3a', color: '#fff' }}
            >
              <Phone className="w-3.5 h-3.5" />
              See urgent support options
            </Link>
          </div>
        </Section>

        <PrivacyNote />
      </div>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
