import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion, type Transition } from 'framer-motion';
import {
  X, ChevronRight, ChevronLeft, CheckCircle2, Home, Users, Flag, UserPlus, Inbox,
  Calendar, Clock, FileText, ClipboardCheck, ClipboardList, MessageCircle, BarChart3,
  CalendarClock, User as UserIcon, BadgeCheck, CreditCard, Settings, ListChecks, Zap,
  Brain, PenLine, Wrench, Route, Sun, Bookmark, TrendingUp, Gauge, FileBarChart,
  Stethoscope, Bell, ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import theralinkLogo from '@/assets/theralink-logo.webp';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';
import { useSpotlightTarget, type SpotlightRect } from './TourSpotlight';

const CLIENT_KEY = 'theralink_tour_client_seen';
const THERAPIST_KEY = 'theralink_tour_therapist_seen';
export const TOUR_EVENT = 'theralink:start-tour';

/** Replay the walkthrough from anywhere (e.g. a Settings link). */
export function startAppTour() {
  window.dispatchEvent(new CustomEvent(TOUR_EVENT));
}


interface Step {
  title: string;
  body: string | JSX.Element;
  cta: string;
  onCta?: () => void;
  showLogo?: boolean;
  spotlight?: string; // data-tour selector
  icon?: LucideIcon;
  /** A concrete "go do this now" action shown alongside Next — for steps
   * that are actual setup tasks (availability, profile, invites), not just
   * things to read about. Navigates and ends the tour, since it takes the
   * person to a different screen. */
  action?: { label: string; onClick: () => void };
}

export function AppTour() {
  const { t } = useTranslation('dashboard');
  const { profile, userRole } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  // The tour outranks every other prompt, so nothing appears on top of it.
  const canShow = useOverlaySlot('app-tour', OVERLAY_PRIORITY.tour, visible);
  const [step, setStep] = useState(0);

  const isTherapist = userRole === 'therapist' || userRole === 'admin';
  const storageKey = isTherapist ? THERAPIST_KEY : CLIENT_KEY;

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
          icon: Home,
          title: tt('workspace.title'),
          body: tt('workspace.body'),
          cta: tt('next'),
          spotlight: 'therapist-dashboard',
        },
        {
          icon: Users,
          title: tt('clients.title'),
          body: tt('clients.body'),
          cta: tt('next'),
          spotlight: 'therapist-clients',
        },
        {
          icon: Flag,
          title: tt('priorityFlags.title'),
          body: tt('priorityFlags.body'),
          cta: tt('next'),
        },
        {
          icon: UserPlus,
          title: tt('addingClients.title'),
          body: (
            <ul className="text-left space-y-2 text-sm text-muted-foreground">
              <li>• <strong className="text-foreground">{tt('addingClients.inviteLink')}</strong> — {tt('addingClients.inviteLinkDesc')}</li>
              <li>• <strong className="text-foreground">{tt('addingClients.emailInvite')}</strong> — {tt('addingClients.emailInviteDesc')}</li>
              <li>• <strong className="text-foreground">{tt('addingClients.externalClients')}</strong> — {tt('addingClients.externalClientsDesc')}</li>
            </ul>
          ),
          cta: tt('next'),
          spotlight: 'therapist-clients',
          action: { label: tt('addingClients.actionLabel'), onClick: () => navigate('/therapist?tab=clients') },
        },
        {
          icon: Inbox,
          title: tt('requests.title'),
          body: tt('requests.body'),
          cta: tt('next'),
          spotlight: 'therapist-requests',
        },
        {
          icon: Calendar,
          title: tt('sessions.title'),
          body: tt('sessions.body'),
          cta: tt('next'),
          spotlight: 'therapist-sessions',
        },
        {
          icon: Clock,
          title: tt('sessionPrep.title'),
          body: tt('sessionPrep.body'),
          cta: tt('next'),
        },
        {
          icon: FileText,
          title: tt('notes.title'),
          body: tt('notes.body'),
          cta: tt('next'),
        },
        {
          icon: ClipboardCheck,
          title: tt('assignments.title'),
          body: tt('assignments.body'),
          cta: tt('next'),
        },
        {
          icon: MessageCircle,
          title: tt('messaging.title'),
          body: tt('messaging.body'),
          cta: tt('next'),
          spotlight: 'therapist-messages',
        },
        {
          icon: BarChart3,
          title: tt('insights.title'),
          body: tt('insights.body'),
          cta: tt('next'),
          spotlight: 'therapist-insights',
        },
        {
          icon: CalendarClock,
          title: tt('availability.title'),
          body: tt('availability.body'),
          cta: tt('next'),
          spotlight: 'therapist-settings',
          action: { label: tt('availability.actionLabel'), onClick: () => navigate('/therapist?tab=settings') },
        },
        {
          icon: UserIcon,
          title: tt('publicProfile.title'),
          body: tt('publicProfile.body'),
          cta: tt('next'),
          spotlight: 'therapist-profile',
          action: { label: tt('publicProfile.actionLabel'), onClick: () => navigate('/therapist?tab=profile') },
        },
        {
          icon: BadgeCheck,
          title: tt('discoverability.title'),
          body: tt('discoverability.body'),
          cta: tt('next'),
        },
        {
          icon: CreditCard,
          title: tt('billing.title'),
          body: tt('billing.body'),
          cta: tt('next'),
          spotlight: 'therapist-billing',
        },
        {
          icon: Settings,
          title: tt('settingsNotifications.title'),
          body: tt('settingsNotifications.body'),
          cta: tt('next'),
          spotlight: 'therapist-settings',
        },
        {
          icon: CheckCircle2,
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
        icon: Home,
        title: ct('home.title'),
        body: ct('home.body'),
        cta: ct('next'),
        spotlight: 'nav-home',
      },
      {
        icon: ClipboardCheck,
        title: ct('quickCheckIn.title'),
        body: ct('quickCheckIn.body'),
        cta: ct('next'),
        spotlight: 'checkin-quick',
      },
      {
        icon: ClipboardList,
        title: ct('fullCheckIn.title'),
        body: ct('fullCheckIn.body'),
        cta: ct('next'),
      },
      {
        icon: ListChecks,
        title: ct('todaysFocus.title'),
        body: ct('todaysFocus.body'),
        cta: ct('next'),
        spotlight: 'focus-today',
      },
      {
        icon: Zap,
        title: ct('rightNow.title'),
        body: ct('rightNow.body'),
        cta: ct('next'),
        spotlight: 'right-now',
      },
      {
        icon: MessageCircle,
        title: ct('thera.title'),
        body: ct('thera.body'),
        cta: ct('next'),
        spotlight: 'nav-thera',
      },
      {
        icon: Brain,
        title: ct('theraMemory.title'),
        body: ct('theraMemory.body'),
        cta: ct('next'),
      },
      {
        icon: PenLine,
        title: ct('journal.title'),
        body: ct('journal.body'),
        cta: ct('next'),
        spotlight: 'nav-journal',
      },
      {
        icon: Wrench,
        title: ct('toolkit.title'),
        body: ct('toolkit.body'),
        cta: ct('next'),
      },
      {
        icon: Route,
        title: ct('guidedTracks.title'),
        body: ct('guidedTracks.body'),
        cta: ct('next'),
      },
      {
        icon: Sun,
        title: ct('everydaySupport.title'),
        body: ct('everydaySupport.body'),
        cta: ct('next'),
      },
      {
        icon: Bookmark,
        title: ct('savedWork.title'),
        body: ct('savedWork.body'),
        cta: ct('next'),
      },
      {
        icon: TrendingUp,
        title: ct('progress.title'),
        body: ct('progress.body'),
        cta: ct('next'),
      },
      {
        icon: Gauge,
        title: ct('wellbeingScore.title'),
        body: ct('wellbeingScore.body'),
        cta: ct('next'),
      },
      {
        icon: FileBarChart,
        title: ct('assessments.title'),
        body: ct('assessments.body'),
        cta: ct('next'),
      },
      {
        icon: Users,
        title: ct('peerCircles.title'),
        body: ct('peerCircles.body'),
        cta: ct('next'),
      },
      {
        icon: Stethoscope,
        title: ct('workingWithTherapist.title'),
        body: ct('workingWithTherapist.body'),
        cta: ct('next'),
      },
      {
        icon: Bell,
        title: ct('notificationsRequests.title'),
        body: ct('notificationsRequests.body'),
        cta: ct('next'),
      },
      {
        icon: ShieldCheck,
        title: ct('privacySafety.title'),
        body: ct('privacySafety.body'),
        cta: ct('next'),
      },
      {
        icon: Settings,
        title: ct('settings.title'),
        body: ct('settings.body'),
        cta: ct('next'),
        spotlight: 'nav-profile',
        action: { label: ct('settings.actionLabel'), onClick: () => navigate('/settings') },
      },
      {
        icon: CheckCircle2,
        title: ct('youreReady.title'),
        body: ct('youreReady.body'),
        cta: ct('youreReady.cta'),
        onCta: () => navigate('/check-in'),
      },
    ];
  }, [isTherapist, navigate, t]);

  useEffect(() => {
    if (!profile?.id) return;
    const key = `${storageKey}:${profile.id}`;
    // Fast local guard so the tour never flashes for someone who has seen it.
    if (localStorage.getItem(key) === '1' || localStorage.getItem(storageKey) === '1') return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const column = isTherapist ? 'therapist_tour_completed' : 'client_tour_completed';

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
      // only fades in once it has settled.
      let afterConfetti = false;
      try { afterConfetti = sessionStorage.getItem('theralink_tour_after_confetti') === '1'; } catch {}
      if (afterConfetti) {
        try { sessionStorage.removeItem('theralink_tour_after_confetti'); } catch {}
      }
      timer = setTimeout(() => {
        if (cancelled) return;
        setVisible(true);
        localStorage.setItem(key, '1');
        void supabase
          .from('profiles')
          .update({ [column]: true } as any)
          .eq('id', profile.id);
      }, afterConfetti ? 3200 : 900);
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [profile?.id, storageKey, isTherapist]);

  // Replay on demand from anywhere in the app.
  useEffect(() => {
    const onStart = () => { setStep(0); setVisible(true); };
    window.addEventListener(TOUR_EVENT, onStart);
    return () => window.removeEventListener(TOUR_EVENT, onStart);
  }, []);

  // Replay via URL flag (?tour=1) so Settings can link here from another screen.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tour') !== '1') return;
    setStep(0);
    setVisible(true);
    params.delete('tour');
    const query = params.toString();
    window.history.replaceState(
      {},
      '',
      window.location.pathname + (query ? `?${query}` : '') + window.location.hash,
    );
  }, []);


  const dismiss = () => setVisible(false);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  const next = () => {
    if (isLast) {
      current.onCta?.();
      dismiss();
    } else {
      setStep((s) => s + 1);
    }
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  // Only found once the real element it names is actually on screen — a
  // step whose feature lives on a page the person isn't currently viewing
  // falls back to the plain centered card below, same as before this pass.
  const targetRect = useSpotlightTarget(current?.spotlight, canShow);
  const reduceMotion = useReducedMotion();
  const springTransition: Transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 300, damping: 30 };

  if (!current) return null;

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
              onNext={next}
              onBack={back}
              onDismiss={dismiss}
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
              onNext={next}
              onBack={back}
              onDismiss={dismiss}
            />
          </CenteredStep>
        )
      )}
    </AnimatePresence>
  );
}

/** Plain centered card + full dim backdrop — for steps with no on-screen anchor. */
function CenteredStep({ children, onDismiss }: { children: ReactNode; onDismiss: () => void }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-[60]"
        onClick={onDismiss}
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
        <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm mx-auto pointer-events-auto overflow-hidden">
          {children}
        </div>
      </motion.div>
    </>
  );
}

const SPOTLIGHT_PAD = 8;
const CARD_GAP = 16;
const CARD_WIDTH = 340;

/**
 * Highlights the real element the current step points at: a transparent
 * "hole" (via an oversized box-shadow, no SVG mask needed) that dims
 * everything else, a soft glowing ring around it, and the card positioned
 * just above or below it — whichever side has room — instead of dead
 * center. The highlight animates smoothly from wherever the previous step
 * pointed to, following scroll/resize live via `rect`.
 */
function SpotlightStep({
  rect, springTransition, onDismiss, children,
}: {
  rect: SpotlightRect;
  springTransition: Transition;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 400;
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
  const top = placeBelow ? rect.top + rect.height + SPOTLIGHT_PAD + CARD_GAP : rect.top - SPOTLIGHT_PAD - CARD_GAP;

  return (
    <>
      <button
        type="button"
        aria-label="Close tour"
        onClick={onDismiss}
        className="fixed inset-0 z-[60] cursor-default bg-transparent"
      />
      <motion.div
        data-testid="tour-spotlight-highlight"
        className="fixed z-[61] rounded-2xl pointer-events-none"
        style={{ boxShadow: '0 0 0 9999px rgba(10, 20, 16, 0.62)' }}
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
        className="fixed z-[62] rounded-2xl pointer-events-none"
        style={{ border: '2px solid hsl(var(--sage))', boxShadow: '0 0 0 5px rgba(122,169,150,0.22)' }}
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
        animate={{ opacity: 1, top, left, y: placeBelow ? '0%' : '-100%' }}
        exit={{ opacity: 0 }}
        transition={springTransition}
        style={{ width: cardWidth }}
      >
        <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
          {children}
        </div>
      </motion.div>
    </>
  );
}

interface TourCardBodyProps {
  t: (key: string, opts?: Record<string, unknown>) => string;
  step: number;
  totalSteps: number;
  current: Step;
  isLast: boolean;
  onNext: () => void;
  onBack: () => void;
  onDismiss: () => void;
}

/** Progress header + icon/title/body + actions — identical whether the step
 * renders as a spotlight tooltip or a plain centered card. */
function TourCardBody({ t, step, totalSteps, current, isLast, onNext, onBack, onDismiss }: TourCardBodyProps) {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11.5px] font-medium text-muted-foreground">
            {t('appTour.chrome.stepOf', { current: step + 1, total: totalSteps })}
          </span>
          <button
            onClick={onDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md"
            aria-label={t('appTour.chrome.closeTour')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className={cn('h-full rounded-full bg-primary transition-all duration-300')}
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
          />
        </div>
      </div>
      <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            {current.showLogo ? (
              <img
                src={theralinkLogo}
                alt="TheraLink"
                width={72}
                height={72}
                className="w-16 h-16 object-contain mx-auto"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                {current.icon ? (
                  <current.icon className="w-6 h-6 text-primary" strokeWidth={1.7} />
                ) : (
                  <span className="block w-5 h-1 rounded-full bg-primary" />
                )}
              </div>
            )}
            <div className="text-center space-y-2">
              <h2 className="text-lg font-bold text-foreground leading-snug">{current.title}</h2>
              {typeof current.body === 'string' ? (
                <p className="text-sm text-muted-foreground leading-relaxed">{current.body}</p>
              ) : (
                current.body
              )}
            </div>
          </motion.div>
        </AnimatePresence>
        {current.action && (
          <Button
            className="w-full gap-2"
            onClick={() => { current.action!.onClick(); onDismiss(); }}
          >
            {current.action.label}
            <ChevronRight className="w-4 h-4" />
          </Button>
        )}
        <div className="flex items-center gap-2">
          {step > 0 && (
            <Button variant="outline" size="icon" onClick={onBack} aria-label={t('appTour.chrome.previousStep')}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}
          <Button
            className="flex-1 gap-2"
            variant={isLast ? 'hero' : current.action ? 'outline' : 'default'}
            onClick={onNext}
          >
            {current.action ? t('appTour.chrome.continueTour') : current.cta}
            {isLast ? <CheckCircle2 className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>

        {!isLast && (
          <button
            onClick={onDismiss}
            className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
          >
            {t('appTour.chrome.skipTour')}
          </button>
        )}
      </div>
    </>
  );
}
