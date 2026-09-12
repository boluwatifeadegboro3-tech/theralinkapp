import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  const { profile, userRole } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  // The tour outranks every other prompt, so nothing appears on top of it.
  const canShow = useOverlaySlot('app-tour', OVERLAY_PRIORITY.tour, visible);
  const [step, setStep] = useState(0);

  const isTherapist = userRole === 'therapist' || userRole === 'admin';
  const storageKey = isTherapist ? THERAPIST_KEY : CLIENT_KEY;

  const steps: Step[] = useMemo(() => {

    if (isTherapist) {
      return [
        {
          showLogo: true,
          title: 'Welcome to TheraLink',
          body: 'A full walkthrough of your console: clients, requests, sessions, notes, assignments, insights and getting discovered. About two minutes.',
          cta: 'Start the tour',
        },
        {
          icon: Home,
          title: '1. Your workspace',
          body: 'The home of your practice: clients needing attention, today’s sessions, new requests and unread messages. On desktop and tablet the side menu keeps every area one click away; on phones use the bottom bar.',
          cta: 'Next',
          spotlight: 'therapist-dashboard',
        },
        {
          icon: Users,
          title: '2. Clients',
          body: 'Every connected client in one list, ordered by who needs you most. Open a client for their timeline, check-ins, shared reflections, assessments, notes and assignments.',
          cta: 'Next',
          spotlight: 'therapist-clients',
        },
        {
          icon: Flag,
          title: '3. Priority flags',
          body: 'Green means steady, amber means watch, red means act soon. Flags come from mood drops, missed check-ins, risk language and rising assessment scores — never from a single bad day alone.',
          cta: 'Next',
        },
        {
          icon: UserPlus,
          title: '4. Adding clients',
          body: (
            <ul className="text-left space-y-2 text-sm text-muted-foreground">
              <li>• <strong className="text-foreground">Invite link</strong> — reusable, share it with anyone.</li>
              <li>• <strong className="text-foreground">Email invite</strong> — existing users get it in-app; new users get a sign-up link that auto-connects them.</li>
              <li>• <strong className="text-foreground">External clients</strong> — people not on TheraLink, still tracked with notes and assignments.</li>
            </ul>
          ),
          cta: 'Next',
          spotlight: 'therapist-invite',
          action: { label: 'Invite a client now', onClick: () => navigate('/therapist?tab=clients') },
        },
        {
          icon: Inbox,
          title: '5. Requests',
          body: 'Connection requests from clients and session requests both land in Requests. Accept or decline; accepting a session puts it straight into your schedule and tells the client it’s approved.',
          cta: 'Next',
        },
        {
          icon: Calendar,
          title: '6. Sessions',
          body: 'Today, Upcoming and Past in one place. Schedule sessions, run them by secure video from inside TheraLink, and reschedule or cancel with the client notified automatically.',
          cta: 'Next',
        },
        {
          icon: Clock,
          title: '7. Session prep',
          body: 'Before each session you get a digest: what changed since you last met, mood and stress movement, tools used, homework completed and anything flagged. Read it in under a minute.',
          cta: 'Next',
        },
        {
          icon: FileText,
          title: '8. Notes',
          body: 'SOAP-style notes attached to the client record, with templates so you’re not starting from a blank page. Notes are yours — clients never see them.',
          cta: 'Next',
        },
        {
          icon: ClipboardCheck,
          title: '9. Assignments and assessments',
          body: 'Send a specific tool, guided track lesson or clinical assessment (PHQ-9, GAD-7, WHO-5 and more). It lands in the client’s saved work with a direct link, and results come back to you scored.',
          cta: 'Next',
        },
        {
          icon: MessageCircle,
          title: '10. Messaging',
          body: 'Secure in-app messages with each client, for brief between-session contact. Unread counts show on your workspace and in the bell.',
          cta: 'Next',
        },
        {
          icon: BarChart3,
          title: '11. Insights and analytics',
          body: 'Trends across your caseload: who is improving, who is stalling, engagement levels, and outcome movement over time. Useful for supervision and reviews.',
          cta: 'Next',
        },
        {
          icon: CalendarClock,
          title: '12. Availability',
          body: 'Set your weekly hours and whether you’re accepting new clients. This drives what people see on your public profile and when they can request a session — clients can’t book you at all until this is set.',
          cta: 'Next',
          action: { label: 'Set my availability now', onClick: () => navigate('/therapist?tab=settings') },
        },
        {
          icon: UserIcon,
          title: '13. Public profile',
          body: 'How you work, modalities, specialties, fees, languages and reviews. Everything is editable and saves as you type. Changes to credentials are reviewed by an admin, usually within 24 hours.',
          cta: 'Next',
          spotlight: 'therapist-profile',
          action: { label: 'Edit my profile now', onClick: () => navigate('/therapist?tab=profile') },
        },
        {
          icon: BadgeCheck,
          title: '14. Discoverability',
          body: 'Turn on “List me on Find a Therapist” to appear in the public directory. Turn it off any time — existing clients stay connected either way.',
          cta: 'Next',
        },
        {
          icon: CreditCard,
          title: '15. Billing and plan',
          body: 'Clients are always free; you pay. Your plan sets how many connected clients you can hold, and you can change it any time from Billing & Plan.',
          cta: 'Next',
        },
        {
          icon: Settings,
          title: '16. Settings and notifications',
          body: 'Choose what you’re emailed and notified about: new connection requests, session requests, messages and client alerts. Everything is off or on per type.',
          cta: 'Next',
        },
        {
          icon: CheckCircle2,
          title: 'You’re set up',
          body: 'Complete your profile so clients can find you. You can replay this tour any time from your profile settings.',
          cta: 'Open my profile',
          onCta: () => navigate('/therapist?tab=profile'),
        },
      ];
    }
    return [
      {
        showLogo: true,
        title: 'Welcome to TheraLink',
        body: 'A private space to track how you’re doing, get support in hard moments, and improve over time — with or without a therapist. Here’s everything, briefly.',
        cta: 'Start the tour',
      },
      {
        icon: Home,
        title: '1. Home',
        body: 'Your starting point each day: a quick check-in, one personalised plan, a Right now row for sudden moments, and anything waiting for you.',
        cta: 'Next',
        spotlight: 'nav-home',
      },
      {
        icon: ClipboardCheck,
        title: '2. Quick check-in',
        body: 'Seconds long: how you feel, and optionally what’s on your mind. You can add your own topics. Everything else in TheraLink learns from these.',
        cta: 'Next',
      },
      {
        icon: ClipboardList,
        title: '3. Full check-in',
        body: 'Tap “More detail” for sleep, energy, what happened and a short reflection. Use it when you have a minute and something to say.',
        cta: 'Next',
      },
      {
        icon: ListChecks,
        title: '4. Today’s Focus',
        body: 'One short plan built from what you’ve told us — usually something in the app and something in real life. Tick things off; it adapts to your day, your mood and the time.',
        cta: 'Next',
      },
      {
        icon: Zap,
        title: '5. Right now',
        body: 'Overwhelmed, anxious, overthinking, can’t sleep, numb, lonely, panicky, grieving. Tap one and a guided step starts immediately — a new option each time until you feel steadier.',
        cta: 'Next',
      },
      {
        icon: MessageCircle,
        title: '6. Thera, your companion',
        body: 'An AI companion that remembers what matters to you and picks up where you left off. Think something through, or just get it off your chest. Thera is support, not a clinician.',
        cta: 'Next',
      },
      {
        icon: Brain,
        title: '7. What Thera remembers',
        body: 'Thera keeps a short memory of the things you’ve said matter — people, pressures, what helps. You can see and clear it any time under Memory.',
        cta: 'Next',
      },
      {
        icon: PenLine,
        title: '8. Journal and reflections',
        body: 'Write freely, or use a prompt matched to the time of day and how you’re feeling. Past entries and check-ins live together in your history.',
        cta: 'Next',
      },
      {
        icon: Wrench,
        title: '9. The toolkit',
        body: 'Practical exercises grouped by what they’re for: grounding, thought challenging, TIPP, cold reset, sleep, worry time, self-compassion and more. Each one guides you step by step.',
        cta: 'Next',
      },
      {
        icon: Route,
        title: '10. Guided tracks',
        body: 'Structured programmes for anxiety, low mood, trauma, burnout, life transitions and more. Short lessons with a practice each time — plus a low-energy option for hard days.',
        cta: 'Next',
      },
      {
        icon: Sun,
        title: '11. Everyday support',
        body: 'Small things between the big ones: companions to read, an evening ritual to close the day, and gentle nudges when you’ve gone quiet.',
        cta: 'Next',
      },
      {
        icon: Bookmark,
        title: '12. Saved work',
        body: 'Anything unfinished — a tool you started, a track lesson, work your therapist assigned — waits here with a link straight back to it. Mark it done and it goes.',
        cta: 'Next',
      },
      {
        icon: TrendingUp,
        title: '13. Progress',
        body: 'A plain-English answer to “am I getting better?”, then your story: mood and stress over 7, 30 or 90 days, then-and-now comparisons, recovery times, wins and track progress.',
        cta: 'Next',
      },
      {
        icon: Gauge,
        title: '14. Your wellbeing score',
        body: 'One number out of 100 built from consistency, mood, recovery and the areas you’ve told us matter. It always explains why it moved — it’s not a diagnosis.',
        cta: 'Next',
      },
      {
        icon: FileBarChart,
        title: '15. Assessments',
        body: 'Recognised questionnaires (PHQ-9, GAD-7, WHO-5 and others) you can take whenever you like. Scores are explained in plain English and tracked over time.',
        cta: 'Next',
      },
      {
        icon: Users,
        title: '16. Peer circles',
        body: 'Small moderated groups around a shared experience. Join a waitlist, get placed in a circle, and take part as much or as little as you want.',
        cta: 'Next',
      },
      {
        icon: Stethoscope,
        title: '17. Working with a therapist',
        body: 'Find one in the directory, or connect using an invite from yours. You choose what they see, and you can disconnect at any time — access ends immediately.',
        cta: 'Next',
      },
      {
        icon: Bell,
        title: '18. Notifications and requests',
        body: 'The bell holds updates; Requests holds anything needing a yes or no — connection invites and session times. Nothing is ever decided for you.',
        cta: 'Next',
      },
      {
        icon: ShieldCheck,
        title: '19. Privacy and safety',
        body: 'TheraLink is private to you. Encrypted, never used to train AI, and nothing reaches a therapist unless you share it. TheraLink is not an emergency service — in a crisis, use Get help.',
        cta: 'Next',
      },
      {
        icon: Settings,
        title: '20. Settings',
        body: 'Your focus areas, reminders, language, and “How Thera speaks to you” — pronouns and tone, so the words fit you. You can also delete your account and all data.',
        cta: 'Next',
        action: { label: 'Open Settings now', onClick: () => navigate('/settings') },
      },
      {
        icon: CheckCircle2,
        title: 'You’re ready',
        body: 'Start with a check-in — less than a minute. You can replay this tour any time from Settings.',
        cta: 'Start my first check-in',
        onCta: () => navigate('/check-in'),
      },
    ];
  }, [isTherapist, navigate]);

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


  return (
    <AnimatePresence>
      {canShow && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-[60]"
            onClick={dismiss}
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
              <div className="px-5 pt-5 pb-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11.5px] font-medium text-muted-foreground">
                    Step {step + 1} of {steps.length}
                  </span>
                  <button
                    onClick={dismiss}
                    className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md"
                    aria-label="Close tour"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn('h-full rounded-full bg-primary transition-all duration-300')}
                    style={{ width: `${((step + 1) / steps.length) * 100}%` }}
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
                    onClick={() => { current.action!.onClick(); dismiss(); }}
                  >
                    {current.action.label}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                )}
                <div className="flex items-center gap-2">
                  {step > 0 && (
                    <Button variant="outline" size="icon" onClick={back} aria-label="Previous step">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    className="flex-1 gap-2"
                    variant={isLast ? 'hero' : current.action ? 'outline' : 'default'}
                    onClick={next}
                  >
                    {current.action ? 'Continue the tour' : current.cta}
                    {isLast ? <CheckCircle2 className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </Button>
                </div>

                {!isLast && (
                  <button
                    onClick={dismiss}
                    className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                  >
                    Skip tour
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
