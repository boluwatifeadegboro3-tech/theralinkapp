import type React from "react";
import { useState, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { motion, AnimatePresence, useReducedMotion, type Transition } from 'framer-motion';
import { ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import theralinkLogo from '@/assets/theralink-logo.webp';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';
import { useSpotlightTarget, type SpotlightRect } from './TourSpotlight';
import { THERAPIST_SETUP_SAVED_EVENT, DASHBOARD_PAINTED_EVENT, isDashboardPainted } from '@/lib/tourEvents';
import { useTourStepNavigation } from '@/hooks/useTourStepNavigation';

const CLIENT_KEY = 'theralink_tour_client_seen';
const THERAPIST_KEY = 'theralink_tour_therapist_seen';
const TOUR_RESUME_KEY = 'theralink:tour-resume';
export const TOUR_EVENT = 'theralink:start-tour';

/** Replay the walkthrough from anywhere (e.g. a Settings link). */
export function startAppTour() {
  window.dispatchEvent(new CustomEvent(TOUR_EVENT));
}

/**
 * Calls `onReady` once `path`'s home screen has actually painted real
 * content, instead of a flat timer that can't tell the splash from the
 * dashboard. Resolves immediately if that screen already reported painting
 * before this ran (the common case for a "retake tour" replay, where the
 * page is already up and the paint event already fired once and won't fire
 * again without a remount). Otherwise listens for the event, bounded by
 * `fallbackMs` in case the paint signal is never observed. Returns a cleanup
 * function.
 */
function waitForDashboardPaint(path: string, fallbackMs: number, onReady: () => void): () => void {
  if (isDashboardPainted(path)) {
    onReady();
    return () => {};
  }
  function cleanup() {
    window.removeEventListener(DASHBOARD_PAINTED_EVENT, onPaint);
    window.clearTimeout(fallback);
  }
  function onPaint(e: Event) {
    const detail = (e as CustomEvent<{ path?: string }>).detail;
    if (detail?.path !== path) return;
    cleanup();
    onReady();
  }
  // If the screen never reported real content, do NOT show the tour over a
  // blank/loading page — it stays unseen and is offered on the next visit.
  const fallback = window.setTimeout(() => {
    cleanup();
    if (isDashboardPainted(path)) onReady();
  }, fallbackMs);
  window.addEventListener(DASHBOARD_PAINTED_EVENT, onPaint);
  return cleanup;
}


interface Step {
  title: string;
  body: string | React.JSX.Element;
  cta: string;
  onCta?: () => void;
  showLogo?: boolean;
  spotlight?: string; // data-tour selector
  /** Full path (+ query) the step's spotlighted element actually lives on.
   * When set, the tour navigates there itself as the step becomes active —
   * so highlighting never depends on the person having already clicked
   * somewhere to get there first. */
  route?: string;
  /** A concrete "go do this now" action shown alongside Next — for steps
   * that are actual setup tasks (availability, profile, invites), not just
   * things to read about. Navigates the person to a different screen. */
  action?: { label: string; onClick: () => void };
  /** For a necessary-setup step: instead of ending the tour when `action`
   * is clicked, hide it and wait for this window event (fired once the
   * person actually saves on the screen `action` sent them to) before
   * resuming automatically at the next step. Without this, `action`
   * behaves as before and ends the tour on click. */
  pausesTourFor?: string;
  /** Marks a step added after people may already have taken the tour, so
   * a returning person can tell what's new at a glance. */
  isNew?: boolean;
}

export function AppTour() {
  const { t } = useTranslation('dashboard');
  const { profile, userRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  // The tour outranks every other prompt, so nothing appears on top of it.
  const canShow = useOverlaySlot('app-tour', OVERLAY_PRIORITY.tour, visible);
  const [step, setStep] = useState(0);
  // Set while a necessary-setup step's action has sent the person to another
  // screen: the tour is hidden (not ended) until that event fires, then it
  // resumes at the next step on its own.
  const [awaitingResume, setAwaitingResume] = useState<string | null>(null);
  // When awaitingResume was set, so a long-abandoned wait doesn't get
  // resumed by some unrelated later save of the same kind (see the listener
  // effect below for why that matters).
  const awaitingResumeAtRef = useRef<number | null>(null);

  const pathRef = useRef(location.pathname);
  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);
  const isTherapist = (userRole === 'therapist' || userRole === 'admin') && !location.pathname.startsWith('/dashboard');
  const storageKey = isTherapist ? THERAPIST_KEY : CLIENT_KEY;

  // Short on purpose. One step at a time, each one opening the real screen
  // it describes, rather than a long read-only slideshow.
  const steps: Step[] = useMemo(() => {
    const tt = (key: string) => t(`appTour.therapist.${key}`);
    if (isTherapist) {
      return [
        {
          showLogo: true,
          title: tt('welcome.title'),
          body: tt('welcome.body'),
          cta: tt('welcome.cta'),
        },
        {
          title: tt('dashboard.title'),
          body: tt('dashboard.body'),
          cta: tt('next'),
          spotlight: 'therapist-dashboard',
          route: '/therapist?tab=dashboard',
        },
        {
          title: tt('clients.title'),
          body: tt('clients.body'),
          cta: tt('next'),
          spotlight: 'therapist-clients',
          route: '/therapist?tab=clients',
        },
        {
          title: tt('requests.title'),
          body: tt('requests.body'),
          cta: tt('next'),
          spotlight: 'therapist-requests',
          route: '/therapist?tab=requests',
        },
        {
          title: tt('tasks.title'),
          body: tt('tasks.body'),
          cta: tt('next'),
          spotlight: 'therapist-tasks',
          route: '/therapist?tab=tasks',
        },
        {
          title: tt('messages.title'),
          body: tt('messages.body'),
          cta: tt('next'),
          spotlight: 'therapist-messages',
          route: '/therapist?tab=messages',
        },
        {
          title: tt('sessions.title'),
          body: tt('sessions.body'),
          cta: tt('next'),
          spotlight: 'therapist-sessions',
          route: '/therapist?tab=sessions',
        },
        {
          title: tt('workspace.title'),
          body: tt('workspace.body'),
          cta: tt('next'),
          spotlight: 'therapist-workspace',
          route: '/therapist?tab=workspace',
        },
        {
          title: tt('insights.title'),
          body: tt('insights.body'),
          cta: tt('next'),
          spotlight: 'therapist-insights',
          route: '/therapist?tab=insights',
        },
        {
          title: tt('notifications.title'),
          body: tt('notifications.body'),
          cta: tt('next'),
          spotlight: 'therapist-notifications',
          route: '/therapist?tab=notifications',
        },
        {
          title: tt('analytics.title'),
          body: tt('analytics.body'),
          cta: tt('next'),
          spotlight: 'therapist-analytics',
          route: '/therapist?tab=analytics',
        },
        {
          title: tt('publicProfile.title'),
          body: tt('publicProfile.body'),
          cta: tt('next'),
          spotlight: 'therapist-profile',
          route: '/therapist?tab=profile',
          action: { label: tt('publicProfile.actionLabel'), onClick: () => navigate('/therapist?tab=profile') },
          pausesTourFor: THERAPIST_SETUP_SAVED_EVENT,
        },
        {
          title: tt('billing.title'),
          body: tt('billing.body'),
          cta: tt('next'),
          spotlight: 'therapist-billing',
          route: '/therapist?tab=admin',
        },
        {
          title: tt('settings.title'),
          body: tt('settings.body'),
          cta: tt('next'),
          spotlight: 'therapist-settings',
          route: '/therapist?tab=settings',
        },
        {
          title: tt('youreSetUp.title'),
          body: tt('youreSetUp.body'),
          cta: tt('youreSetUp.cta'),
          onCta: () => navigate('/therapist?tab=profile'),
        },
      ];
    }

    const ct = (key: string) => t(`appTour.client.${key}`);
    return [
      {
        showLogo: true,
        title: ct('welcome.title'),
        body: ct('welcome.body'),
        cta: ct('welcome.cta'),
      },
      {
        title: ct('quickCheckIn.title'),
        body: ct('quickCheckIn.body'),
        cta: ct('next'),
        spotlight: 'checkin-quick',
        route: '/dashboard',
        action: { label: ct('quickCheckIn.actionLabel'), onClick: () => navigate('/check-in') },
      },
      {
        title: ct('todaysFocus.title'),
        body: ct('todaysFocus.body'),
        cta: ct('next'),
        spotlight: 'focus-today',
        route: '/dashboard',
        action: { label: ct('todaysFocus.actionLabel'), onClick: () => navigate('/profile/focus-areas') },
      },
      {
        title: ct('rightNow.title'),
        body: ct('rightNow.body'),
        cta: ct('next'),
        spotlight: 'right-now',
        route: '/dashboard',
      },
      {
        title: ct('betweenSessions.title'),
        body: ct('betweenSessions.body'),
        cta: ct('next'),
        spotlight: 'between-sessions',
        route: '/dashboard',
        isNew: true,
        action: { label: ct('betweenSessions.actionLabel'), onClick: () => navigate('/my-therapist?tab=exercises') },
      },
      {
        title: ct('toolkit.title'),
        body: ct('toolkit.body'),
        cta: ct('next'),
        spotlight: 'toolkit',
        route: '/dashboard',
        action: { label: ct('toolkit.actionLabel'), onClick: () => navigate('/toolkit') },
      },
      {
        title: ct('savedWork.title'),
        body: ct('savedWork.body'),
        cta: ct('next'),
        spotlight: 'saved-work',
        route: '/dashboard',
        action: { label: ct('savedWork.actionLabel'), onClick: () => navigate('/saved') },
      },
      {
        title: ct('exploreMore.title'),
        body: ct('exploreMore.body'),
        cta: ct('next'),
        spotlight: 'between-session-grid',
        route: '/dashboard',
        isNew: true,
      },
      {
        title: ct('journal.title'),
        body: ct('journal.body'),
        cta: ct('next'),
        spotlight: 'nav-journal',
        route: '/dashboard',
        action: { label: ct('journal.actionLabel'), onClick: () => navigate('/journal/new') },
      },
      {
        title: ct('history.title'),
        body: ct('history.body'),
        cta: ct('next'),
        spotlight: 'nav-history',
        route: '/dashboard',
        action: { label: ct('history.actionLabel'), onClick: () => navigate('/history') },
      },
      {
        title: ct('progress.title'),
        body: ct('progress.body'),
        cta: ct('next'),
        spotlight: 'nav-progress',
        route: '/dashboard',
        action: { label: ct('progress.actionLabel'), onClick: () => navigate('/progress') },
      },
      {
        title: ct('thera.title'),
        body: ct('thera.body'),
        cta: ct('next'),
        spotlight: 'nav-thera',
        route: '/dashboard',
        action: { label: ct('thera.actionLabel'), onClick: () => navigate('/thera') },
      },
      {
        title: ct('myTherapist.title'),
        body: ct('myTherapist.body'),
        cta: ct('next'),
        spotlight: 'my-therapist',
        route: '/dashboard',
      },
      {
        title: ct('getHelp.title'),
        body: ct('getHelp.body'),
        cta: ct('next'),
        spotlight: 'nav-get-help',
        route: '/dashboard',
        action: { label: ct('getHelp.actionLabel'), onClick: () => navigate('/get-help') },
      },
      {
        title: ct('reminders.title'),
        body: ct('reminders.body'),
        cta: ct('next'),
        spotlight: 'nav-profile',
        route: '/dashboard',
        isNew: true,
        action: { label: ct('reminders.actionLabel'), onClick: () => navigate('/settings/notifications') },
      },
      {
        title: ct('profile.title'),
        body: ct('profile.body'),
        cta: ct('next'),
        spotlight: 'nav-profile',
        route: '/dashboard',
        action: { label: ct('profile.actionLabel'), onClick: () => navigate('/profile') },
      },
      {
        title: ct('youreReady.title'),
        body: ct('youreReady.body'),
        cta: ct('youreReady.cta'),
        onCta: () => navigate('/check-in'),
      },
    ];
  }, [isTherapist, navigate, t]);

  useEffect(() => {
    if (!profile?.id) return;
    try {
      const raw = sessionStorage.getItem(TOUR_RESUME_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { profileId?: string; step?: number; role?: string; origin?: string; savedAt?: number };
      if (saved.profileId !== profile.id || saved.role !== storageKey || saved.origin !== location.pathname) return;
      // A marker left over from an action step whose destination the person
      // never came back from (closed the tab's work, got distracted, etc.)
      // used to sit in sessionStorage indefinitely — any later, unrelated
      // visit to the dashboard/console home within the same tab session
      // would pop the tour back up out of nowhere. Treat it as stale past a
      // short window instead of resuming.
      const RESUME_WINDOW_MS = 15 * 60 * 1000;
      const isStale = !saved.savedAt || Date.now() - saved.savedAt > RESUME_WINDOW_MS;
      sessionStorage.removeItem(TOUR_RESUME_KEY);
      if (isStale) return;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resumes the tour from sessionStorage; profile/location are async-resolved and this effect's own deps array gates when it re-runs, so it can't be a lazy state initializer
      if (typeof saved.step === 'number') setStep(Math.max(0, Math.min(saved.step, steps.length - 1)));
      setVisible(true);
    } catch { /* storage unavailable */ }
  }, [location.pathname, profile?.id, steps.length, storageKey]);

  useEffect(() => {
    if (!profile?.id) return;
    // Wait until the role is known — otherwise a therapist whose role is
    // still loading would be shown (and marked as having seen) the client tour.
    if (userRole == null) return;
    // Never during sign-up: only once setup is finished and the person has
    // actually landed on their home screen.
    if (!isTherapist && !profile.onboarding_completed) return;
    const home = isTherapist ? ['/therapist', '/dashboard'] : ['/dashboard'];
    if (!home.includes(location.pathname)) return;
    const key = `${storageKey}:${profile.id}`;
    // Fast local guard so the tour never flashes for someone who has seen it.
    if (localStorage.getItem(key) === '1' || localStorage.getItem(storageKey) === '1') return;
    // Only for new accounts: someone who joined more than 30 days ago never
    // gets the first-run walkthrough automatically (they can still replay it).
    const createdAt = (profile as any).created_at ? Date.parse((profile as any).created_at) : NaN;
    if (Number.isFinite(createdAt) && Date.now() - createdAt > 30 * 24 * 60 * 60 * 1000) {
      localStorage.setItem(key, '1');
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopPaintWait: (() => void) | undefined;
    const column = isTherapist ? 'therapist_tour_completed' : 'client_tour_completed';
    // Bounds how long the tour waits for the home screen's real paint signal
    // once its settle delay has passed, in case that screen never fires it
    // (an unexpected code path) — never hang the first-run tour forever.
    const PAINT_FALLBACK_MS = 7000;

    (async () => {
      // Server-side flag: shown once per person, on any device.
      const { data } = await supabase
        .from('profiles')
        .select(column)
        .eq('id', profile.id)
        .maybeSingle();
      if (cancelled) return;
      if ((data as any)?.[column]) {
        localStorage.setItem(key, '1');
        return;
      }
      // Straight after sign-up the welcome confetti plays first; the tour
      // only fades in once it has settled. Rather than a flat guessed
      // delay, use the real moment confetti fired (Onboarding.tsx) and wait
      // out only whatever's left of its settle time — a slow connection
      // (which delays this very profile fetch) means confetti has likely
      // already settled by now, so the tour shouldn't add a needless extra
      // wait on top; a fast one means most of the settle time is still owed.
      const CONFETTI_SETTLE_MS = 2500;
      let afterConfetti = false;
      let delay = 900;
      try {
        afterConfetti = sessionStorage.getItem('theralink_tour_after_confetti') === '1';
        if (afterConfetti) {
          const firedAt = Number(sessionStorage.getItem('theralink_confetti_fired_at'));
          const elapsed = Number.isFinite(firedAt) && firedAt > 0 ? Date.now() - firedAt : 0;
          delay = Math.max(0, CONFETTI_SETTLE_MS - elapsed);
        }
      } catch {}
      if (afterConfetti) {
        try {
          sessionStorage.removeItem('theralink_tour_after_confetti');
          sessionStorage.removeItem('theralink_confetti_fired_at');
        } catch {}
      }
      timer = setTimeout(() => {
        if (cancelled) return;
        // The person may have moved on while we waited — never pop the
        // welcome card over another screen.
        if (!home.includes(pathRef.current)) return;
        // The settle delay above is a minimum, not a guarantee the home
        // screen has actually finished its own splash-to-content load (that
        // can legitimately take much longer, e.g. a slow chunk fetch) — wait
        // for its real paint signal too, so the tour never shows itself over
        // a still-loading screen.
        const path = pathRef.current;
        stopPaintWait = waitForDashboardPaint(path, PAINT_FALLBACK_MS, () => {
          if (cancelled) return;
          if (!home.includes(pathRef.current)) return;
          setVisible(true);
          localStorage.setItem(key, '1');
          void supabase
            .from('profiles')
            .update({ [column]: true } as any)
            .eq('id', profile.id);
        });
      }, delay);
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      if (stopPaintWait) stopPaintWait();
    };
  }, [profile?.id, profile?.onboarding_completed, location.pathname, storageKey, isTherapist, userRole]);

  // Replay on demand from anywhere in the app.
  useEffect(() => {
    const onStart = () => { setStep(0); setVisible(true); };
    window.addEventListener(TOUR_EVENT, onStart);
    return () => window.removeEventListener(TOUR_EVENT, onStart);
  }, []);

  // Resume a paused necessary-setup step once its screen reports a save.
  // The save events this listens for (e.g. THERAPIST_SETUP_SAVED_EVENT) are
  // fired by general-purpose save actions the person can trigger at any
  // later, unrelated time — not just the one the tour sent them to do. If
  // they abandoned the tour on that step and never came back, awaitingResume
  // would otherwise sit set indefinitely (this component never remounts),
  // so the very next ordinary save of that kind - possibly days later -
  // would pop the tour back up out of nowhere. Only resume within a short
  // window of the action actually being taken.
  useEffect(() => {
    if (!awaitingResume) return;
    const RESUME_WINDOW_MS = 15 * 60 * 1000;
    const onSaved = () => {
      const startedAt = awaitingResumeAtRef.current;
      setAwaitingResume(null);
      awaitingResumeAtRef.current = null;
      if (startedAt && Date.now() - startedAt > RESUME_WINDOW_MS) return;
      setStep((s) => Math.min(s + 1, steps.length - 1));
      setVisible(true);
    };
    window.addEventListener(awaitingResume, onSaved);
    return () => window.removeEventListener(awaitingResume, onSaved);
  }, [awaitingResume, steps.length]);

  // Replay via URL flag (?tour=1) so Settings can link here from another screen.
  // Waits for the role so a therapist replaying gets the therapist steps.
  // Depends on `location.search` (not just `userRole`): AppTour is now
  // mounted once at the app root and never remounts on navigation, so
  // without this the effect would only ever run once per page load and
  // silently miss every subsequent "Retake tour" click, which just changes
  // the URL under an already-mounted instance.
  useEffect(() => {
    if (userRole == null) return;
    const params = new URLSearchParams(location.search);
    if (params.get('tour') !== '1') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- responds to a `?tour=1` URL param (an external signal, not a prop) and also strips it from the URL via navigate() below; can't be computed during render
    setStep(0);
    setVisible(true);
    params.delete('tour');
    const query = params.toString();
    navigate(location.pathname + (query ? `?${query}` : '') + location.hash, { replace: true });
  }, [userRole, location.search, location.pathname, location.hash, navigate]);


  const dismiss = () => {
    setVisible(false);
    try { sessionStorage.removeItem(TOUR_RESUME_KEY); } catch { /* storage unavailable */ }
  };
  const current = steps[step];
  const isLast = step === steps.length - 1;

  // Go to the place being explained, not just describe it — every step with
  // a `route` sends the person there automatically as it becomes current
  // (stepping forward, back, or resuming), so the spotlight below always has
  // the real element to find instead of depending on them having navigated
  // there themselves first.
  useTourStepNavigation(visible, `${storageKey}:${step}`, current?.route);

  const next = () => {
    if (isLast) {
      current.onCta?.();
      dismiss();
    } else {
      setStep((s) => s + 1);
    }
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const runAction = () => {
    try {
      sessionStorage.setItem(TOUR_RESUME_KEY, JSON.stringify({
        profileId: profile?.id,
        role: storageKey,
        step,
        origin: isTherapist ? '/therapist' : '/dashboard',
        savedAt: Date.now(),
      }));
    } catch { /* storage unavailable */ }
    current.action?.onClick();
    if (current.pausesTourFor) {
      // Hide (not end) — the effect above resumes at the next step once
      // the destination screen reports the person actually saved.
      awaitingResumeAtRef.current = Date.now();
      setAwaitingResume(current.pausesTourFor);
      setVisible(false);
    } else {
      setVisible(false);
    }
  };

  // Only found once the real element it names is actually on screen. The
  // effect above gets the right page loaded first for every step that
  // names one; this still falls back to the plain centered card below for
  // the few steps with no fixed location (welcome, completion) or in the
  // brief window before a just-navigated page finishes mounting.
  const targetRect = useSpotlightTarget(current?.spotlight, canShow);
  const reduceMotion = useReducedMotion();
  const springTransition: Transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 300, damping: 30 };

  if (!current) return null;

  // Hard stop: never render during sign-up or setup, whatever triggered it.
  const SETUP_ROUTES = ['/auth', '/role-select', '/onboarding', '/therapist/onboarding', '/therapist-pending', '/reset-password', '/become-therapist'];
  const inSetup = SETUP_ROUTES.some((r) => location.pathname === r || location.pathname.startsWith(`${r}/`));
  const setupDone = isTherapist || !!profile?.onboarding_completed;
  if (inSetup || !setupDone) return null;
  // The tour only ever lives on the home screen it explains.
  const homeRoutes = isTherapist ? ['/therapist', '/dashboard'] : ['/dashboard'];
  if (!homeRoutes.includes(location.pathname)) return null;

  return (
    <AnimatePresence>
      {canShow && (
        targetRect ? (
          <SpotlightStep
            key="spotlight"
            rect={targetRect}
            springTransition={springTransition}
            onDismiss={dismiss}
          >
            <TourCardBody
              t={t}
              step={step}
              totalSteps={steps.length}
              current={current}
              isLast={isLast}
              variant="spotlight"
              onNext={next}
              onBack={back}
              onDismiss={dismiss}
              onAction={runAction}
            />
          </SpotlightStep>
        ) : (
          <CenteredStep key="centered" onDismiss={dismiss}>
            <TourCardBody
              t={t}
              step={step}
              totalSteps={steps.length}
              current={current}
              isLast={isLast}
              variant="centered"
              onNext={next}
              onBack={back}
              onDismiss={dismiss}
              onAction={runAction}
            />
          </CenteredStep>
        )
      )}
    </AnimatePresence>
  );
}

/** Compact centered annotation for welcome and completion steps. */
function CenteredStep({ children, onDismiss }: { children: ReactNode; onDismiss: () => void }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/30 z-[60] pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 24 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
        style={{
          paddingLeft: 'max(1rem, env(safe-area-inset-left))',
          paddingRight: 'max(1rem, env(safe-area-inset-right))',
          paddingTop: 'max(1rem, env(safe-area-inset-top))',
          paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
        }}
      >
        <div className="bg-background/95 rounded-xl w-full max-w-[260px] mx-auto pointer-events-auto overflow-hidden shadow-lg">
          {children}
        </div>
      </motion.div>
    </>
  );
}

const SPOTLIGHT_PAD = 7;
const CARD_GAP = 14;
const CARD_WIDTH = 340;
const CARD_ESTIMATED_HEIGHT = 150;

/**
 * Highlights the real element the current step points at: a transparent
 * "hole" (via an oversized box-shadow, no SVG mask needed) that dims the
 * rest only lightly — the app underneath stays legible — plus a thin
 * glowing ring, and a small anchored tooltip (with a pointer arrow)
 * positioned just above or below it, whichever side has room, instead of a
 * full card dead center. The highlight animates smoothly from wherever the
 * previous step pointed to, following scroll/resize live via `rect`.
 */
function SpotlightStep({
  rect, springTransition, onDismiss, children,
}: {
  rect: SpotlightRect;
  springTransition: Transition;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation('dashboard');
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cardHeight, setCardHeight] = useState(CARD_ESTIMATED_HEIGHT);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 400,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Measure the card itself so it is never clipped off-screen, whatever the
  // step's text length or the phone's height.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setCardHeight(el.offsetHeight || CARD_ESTIMATED_HEIGHT));
    ro.observe(el);
    setCardHeight(el.offsetHeight || CARD_ESTIMATED_HEIGHT);
    return () => ro.disconnect();
  }, [children]);

  const viewportH = viewport.h;
  const viewportW = viewport.w;
  const placeBelow = rect.top < viewportH * 0.55;
  const cardWidth = Math.min(CARD_WIDTH, viewportW - 32);
  const left = Math.min(
    Math.max(rect.left + rect.width / 2 - cardWidth / 2, 16),
    viewportW - cardWidth - 16,
  );
  // Always animate the same {top, left} pair (never switch to a `bottom`
  // key) so framer-motion has a stable "from" value to spring between
  // steps; the "above" placement is achieved with a transform flip instead,
  // which needs no advance knowledge of the card's rendered height.
  const desiredTop = placeBelow
    ? rect.top + rect.height + SPOTLIGHT_PAD + CARD_GAP
    : rect.top - SPOTLIGHT_PAD - CARD_GAP - cardHeight;
  const top = Math.min(Math.max(desiredTop, 16), Math.max(16, viewportH - cardHeight - 16));

  return (
    <>
      <button
        type="button"
        aria-label={t('appTour.chrome.closeTour')}
        onClick={onDismiss}
        className="fixed inset-0 z-[60] cursor-default bg-transparent pointer-events-none"
        tabIndex={-1}
      />
      <motion.div
        data-testid="tour-spotlight-highlight"
        className="fixed z-[61] rounded-2xl pointer-events-none shadow-[0_0_0_9999px_hsl(var(--foreground)/0.45)]"
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          top: rect.top - SPOTLIGHT_PAD,
          left: rect.left - SPOTLIGHT_PAD,
          width: rect.width + SPOTLIGHT_PAD * 2,
          height: rect.height + SPOTLIGHT_PAD * 2,
        }}
        exit={{ opacity: 0 }}
        transition={springTransition}
      />
      <motion.div
        className="fixed z-[62] rounded-2xl pointer-events-none border-2 border-primary/70 shadow-[0_0_0_6px_hsl(var(--primary)/0.18),0_0_36px_8px_hsl(var(--primary)/0.35)]"
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          top: rect.top - SPOTLIGHT_PAD,
          left: rect.left - SPOTLIGHT_PAD,
          width: rect.width + SPOTLIGHT_PAD * 2,
          height: rect.height + SPOTLIGHT_PAD * 2,
        }}
        exit={{ opacity: 0 }}
        transition={springTransition}
      />
      <motion.div
        className="fixed z-[63] pointer-events-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, top, left }}
        exit={{ opacity: 0 }}
        transition={springTransition}
        style={{ width: cardWidth }}
      >
        <div ref={cardRef} className="relative">
          <span
            aria-hidden="true"
            className={cn(
              'absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-card',
              placeBelow ? '-top-[5px]' : 'top-[calc(100%-5px)]',
            )}
          />
          <div className="relative bg-card rounded-2xl border border-border/70 overflow-hidden shadow-lift">
            {children}
          </div>
        </div>
      </motion.div>
    </>
  );
}

interface TourCardBodyProps {
  t: TFunction<'dashboard'>;
  step: number;
  totalSteps: number;
  current: Step;
  isLast: boolean;
  /** `spotlight` gets the minimal anchored-tooltip chrome (dots, no header);
   * `centered` (welcome / completion, which never have a real on-screen
   * target) keeps a slightly fuller card since it's shown only twice. */
  variant: 'spotlight' | 'centered';
  onNext: () => void;
  onBack: () => void;
  onDismiss: () => void;
  onAction: () => void;
}

/** Minimal annotation shared by spotlight and centered steps: dots instead
 * of a "Step X of Y" progress bar, one line of copy, and an icon-only Next
 * for a plain step so nothing but the highlighted element and a short
 * sentence competes for attention. */
function TourCardBody({ t, step, totalSteps, current, isLast, variant, onNext, onBack, onDismiss, onAction }: TourCardBodyProps) {
  const isCentered = variant === 'centered';
  // A plain "Next" with nothing else going on collapses to an icon-only
  // button; a step with its own action, or the final step's real CTA, keeps
  // a labeled button so its meaning doesn't get lost.
  
  return (
    <div className={cn(isCentered ? 'p-6 space-y-2.5' : 'p-5 space-y-3')}>
      {!isCentered && (
        <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
          {t('appTour.chrome.stepOf', { current: step + 1, total: totalSteps })}
        </span>
      )}
      {isCentered && (
        <span className="sr-only">{t('appTour.chrome.stepOf', { current: step + 1, total: totalSteps })}</span>
      )}
      <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="space-y-1.5"
          >
            {isCentered && current.showLogo && (
              <img src={theralinkLogo} alt="Theralink" width={72} height={72} className="w-10 h-10 object-contain mx-auto mb-1" />
            )}
            {current.isNew && (
              <span className={cn('block text-[10px] font-semibold uppercase tracking-wide text-primary', isCentered && 'text-center')}>
                {t('appTour.chrome.newStep')}
              </span>
            )}
            <div className={cn('space-y-1.5', isCentered && 'text-center')}>
              <h2 className={cn('font-display text-foreground leading-snug', isCentered ? 'text-xl' : 'text-[19px]')}>{current.title}</h2>
              {typeof current.body === 'string' ? (
                <p className="text-[13.5px] text-muted-foreground leading-relaxed">{current.body}</p>
              ) : (
                current.body
              )}
            </div>
          </motion.div>
      </AnimatePresence>
      {current.action && (
        <div className={cn('flex pt-1', isCentered && 'justify-center')}>
          <Button type="button" size="sm" variant="outline" className="h-8 gap-1 px-3 text-xs" onClick={onAction}>
            {current.action.label}<ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
      {!isCentered && (
        <div className="flex items-center justify-center gap-2 pt-1" aria-hidden="true">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span key={i} className={cn('h-2 w-2 rounded-full transition-colors duration-200', i === step ? 'bg-primary' : 'bg-muted')} />
          ))}
        </div>
      )}
      {isCentered ? (
        <div className="pt-1.5 space-y-1.5">
          <Button type="button" className="w-full h-10 text-sm" onClick={onNext}>
            {current.cta}
            {isLast && <CheckCircle2 className="w-3.5 h-3.5" />}
          </Button>
          {!isLast && (
            <button
              onClick={onDismiss}
              className="w-full h-9 text-center text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {t('appTour.chrome.skipTour')}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            {step > 0 ? (
              <Button type="button" variant="outline" size="sm" onClick={onBack} aria-label={t('appTour.chrome.previousStep')} className="h-9 shrink-0 px-3 text-xs">
                <ChevronLeft className="w-3.5 h-3.5" />{t('appTour.chrome.back', { defaultValue: 'Back' })}
              </Button>
            ) : <span />}
            <Button type="button" size="sm" className="h-9 min-w-0 gap-1 px-4 text-xs" onClick={onNext}>
              <span className="truncate">{current.action ? t('appTour.chrome.continueTour') : current.cta}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </Button>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="block h-8 w-full text-center text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {t('appTour.chrome.skipTour')}
          </button>
        </div>
      )}
    </div>
  );
}
