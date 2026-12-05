import { withReturnRoute } from '@/lib/returnRoute';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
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

function buildRoutes(t: TFunction): Record<string, SelfRoute> {
  return {
    ground: {
      key: 'ground',
      title: t('supportPage.routes.ground.title'),
      body: t('supportPage.routes.ground.body'),
      to: '/moments/overwhelmed',
      icon: Wind,
      reason: t('supportPage.routes.ground.reason'),
    },
    sit: {
      key: 'sit',
      title: t('supportPage.routes.sit.title', 'Just sit with this'),
      body: t('supportPage.routes.sit.body', 'No prompts, no questions — a held space for when something is moving and you can\'t name it yet.'),
      to: '/sit',
      icon: Wind,
      reason: t('supportPage.routes.sit.reason', 'For when you don\'t need a tool, just a quiet moment'),
    },
    journal: {
      key: 'journal',
      title: t('supportPage.routes.journal.title'),
      body: t('supportPage.routes.journal.body'),
      to: '/journal',
      icon: NotebookPen,
      reason: t('supportPage.routes.journal.reason'),
    },
    thera: {
      key: 'thera',
      title: t('supportPage.routes.thera.title'),
      body: t('supportPage.routes.thera.body'),
      to: '/thera',
      icon: MessageCircle,
      reason: t('supportPage.routes.thera.reason'),
    },
    tools: {
      key: 'tools',
      title: t('supportPage.routes.tools.title'),
      body: t('supportPage.routes.tools.body'),
      to: '/tools',
      icon: Compass,
      reason: t('supportPage.routes.tools.reason'),
    },
    tracks: {
      key: 'tracks',
      title: t('supportPage.routes.tracks.title'),
      body: t('supportPage.routes.tracks.body'),
      to: '/tracks',
      icon: Compass,
      reason: t('supportPage.routes.tracks.reason'),
    },
    checkin: {
      key: 'checkin',
      title: t('supportPage.routes.checkin.title'),
      body: t('supportPage.routes.checkin.body'),
      to: '/check-in',
      icon: NotebookPen,
      reason: t('supportPage.routes.checkin.reason'),
    },
    focus: {
      key: 'focus',
      title: t('supportPage.routes.focus.title'),
      body: t('supportPage.routes.focus.body'),
      to: '/dashboard',
      icon: Compass,
      reason: t('supportPage.routes.focus.reason'),
    },
  };
}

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
        style={{ color: INK, fontFamily: "var(--font-display)" }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function RouteCard({ route }: { route: SelfRoute }) {
  const Icon = route.icon;
  const location = useLocation();
  const destination = withReturnRoute(route.to, `${location.pathname}${location.search}${location.hash}`);
  return (
    <Link to={destination} className="block rounded-2xl p-4" style={CARD}>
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
    title: t('supportPage.meta.title'),
    description: t('supportPage.meta.description'),
  });

  const ROUTES = buildRoutes(t);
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
      eyebrow: t('supportPage.band.struggling.eyebrow'),
      title: t('supportPage.band.struggling.title'),
      intro: t('supportPage.band.struggling.intro'),
    },
    mixed: {
      eyebrow: t('supportPage.band.mixed.eyebrow'),
      title: t('supportPage.band.mixed.title'),
      intro: t('supportPage.band.mixed.intro'),
    },
    steady: {
      eyebrow: t('supportPage.band.steady.eyebrow'),
      title: t('supportPage.band.steady.title'),
      intro: t('supportPage.band.steady.intro'),
    },
    unknown: {
      eyebrow: t('supportPage.band.unknown.eyebrow'),
      title: t('supportPage.band.unknown.title'),
      intro: t('supportPage.band.unknown.intro'),
    },
  }[band];

  const picks: SelfRoute[] = [];
  const add = (r: SelfRoute) => {
    if (!picks.find((p) => p.key === r.key)) picks.push(r);
  };

  if (band === 'struggling') {
    add(ROUTES.ground);
    add(ROUTES.sit);
    add(ROUTES.thera);
    if (mood !== null && mood <= 5.5) add(ROUTES.journal);
    add(ROUTES.focus);
    add(ROUTES.tools);
  } else if (band === 'mixed') {
    if (stress !== null && stress <= 4.5) add(ROUTES.ground);
    if (stress !== null && stress <= 4.5) add(ROUTES.sit);
    add(
      goal
        ? { ...ROUTES.focus, reason: t('supportPage.routes.focus.reasonMixed', { area: goalAreaLabel(t, goal.area_key).toLowerCase() }) }
        : ROUTES.focus,
    );
    add(ROUTES.journal);
    add(ROUTES.thera);
    add(ROUTES.tools);
    add(ROUTES.tracks);
  } else if (band === 'steady') {
    add({ ...ROUTES.checkin, reason: t('supportPage.routes.checkin.reasonSteady') });
    add({ ...ROUTES.tracks, reason: t('supportPage.routes.tracks.reasonSteady') });
    add({ ...ROUTES.journal, reason: t('supportPage.routes.journal.reasonSteady') });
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
            style={{ color: INK, fontFamily: "var(--font-display)" }}
          >
            {t('supportPage.heading')}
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
              {t('supportPage.urgentBanner.title')}
            </p>
            <p className="text-[13.5px] mt-1 leading-relaxed" style={{ color: '#7a4a35' }}>
              {t('supportPage.urgentBanner.body')}
            </p>
            <Link
              to="/get-help"
              className="inline-flex items-center gap-2 mt-3 rounded-full px-4 py-2 text-[13px] font-semibold"
              style={{ background: '#8a3d20', color: '#fff' }}
            >
              <Phone className="w-3.5 h-3.5" />
              {t('supportPage.urgentBanner.cta')}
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


        <Section eyebrow={t('supportPage.professional.eyebrow')} title={t('supportPage.professional.title')}>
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
                      {t('supportPage.professional.yourTherapist.title')}
                    </p>
                    <p className="text-[13px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
                      {t('supportPage.professional.yourTherapist.body')}
                    </p>
                    <Link
                      to="/my-therapist"
                      className="inline-flex items-center gap-1.5 mt-3 text-[13px] font-semibold"
                      style={{ color: '#2d4a3a' }}
                    >
                      {t('supportPage.professional.yourTherapist.cta')} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="text-[14.5px] font-semibold" style={{ color: INK }}>
                      {t('supportPage.professional.findTherapist.title')}
                    </p>
                    <p className="text-[13px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
                      {t('supportPage.professional.findTherapist.body')}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-3">
                      <Link
                        to="/therapists"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold"
                        style={{ color: '#2d4a3a' }}
                      >
                        {t('supportPage.professional.findTherapist.browseCta')} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/find-support"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold"
                        style={{ color: INK_SOFT }}
                      >
                        {t('supportPage.professional.findTherapist.otherCta')}
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Section>

        <Section eyebrow={t('supportPage.urgentSection.eyebrow')} title={t('supportPage.urgentSection.title')}>
          <div className="rounded-2xl p-4" style={CARD}>
            <p className="text-[13.5px] leading-relaxed" style={{ color: INK_SOFT }}>
              {t('supportPage.urgentSection.body')}
            </p>
            <Link
              to="/get-help"
              className="inline-flex items-center gap-2 mt-3 rounded-full px-4 py-2 text-[13px] font-semibold"
              style={{ background: '#2d4a3a', color: '#fff' }}
            >
              <Phone className="w-3.5 h-3.5" />
              {t('supportPage.urgentSection.cta')}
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
