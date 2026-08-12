import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import theralinkLogo from '@/assets/theralink-logo.webp';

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
}

export function AppTour() {
  const { profile, userRole } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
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
          title: '1. Your workspace',
          body: 'The home of your practice: clients needing attention, today\u2019s sessions, new requests and unread messages. On desktop and tablet the side menu keeps every area one click away; on phones use the bottom bar.',
          cta: 'Next',
          spotlight: 'therapist-dashboard',
        },
        {
          title: '2. Clients',
          body: 'Every connected client in one list, ordered by who needs you most. Open a client for their timeline, check\u2011ins, shared reflections, assessments, notes and assignments.',
          cta: 'Next',
          spotlight: 'therapist-clients',
        },
        {
          title: '3. Priority flags',
          body: 'Green means steady, amber means watch, red means act soon. Flags come from mood drops, missed check\u2011ins, risk language and rising assessment scores \u2014 never from a single bad day alone.',
          cta: 'Next',
        },
        {
          title: '4. Adding clients',
          body: (
            <ul className="text-left space-y-2 text-sm text-muted-foreground">
              <li>• <strong className="text-foreground">Invite link</strong> \u2014 reusable, share it with anyone.</li>
              <li>• <strong className="text-foreground">Email invite</strong> \u2014 existing users get it in\u2011app; new users get a sign\u2011up link that auto\u2011connects them.</li>
              <li>• <strong className="text-foreground">External clients</strong> \u2014 people not on TheraLink, still tracked with notes and assignments.</li>
            </ul>
          ),
          cta: 'Next',
          spotlight: 'therapist-invite',
        },
        {
          title: '5. Requests',
          body: 'Connection requests from clients and session requests both land in Requests. Accept or decline; accepting a session puts it straight into your schedule and tells the client it\u2019s approved.',
          cta: 'Next',
        },
        {
          title: '6. Sessions',
          body: 'Today, Upcoming and Past in one place. Schedule sessions, run them by secure video from inside TheraLink, and reschedule or cancel with the client notified automatically.',
          cta: 'Next',
        },
        {
          title: '7. Session prep',
          body: 'Before each session you get a digest: what changed since you last met, mood and stress movement, tools used, homework completed and anything flagged. Read it in under a minute.',
          cta: 'Next',
        },
        {
          title: '8. Notes',
          body: 'SOAP\u2011style notes attached to the client record, with templates so you\u2019re not starting from a blank page. Notes are yours \u2014 clients never see them.',
          cta: 'Next',
        },
        {
          title: '9. Assignments and assessments',
          body: 'Send a specific tool, guided track lesson or clinical assessment (PHQ\u20119, GAD\u20117, WHO\u20115 and more). It lands in the client\u2019s saved work with a direct link, and results come back to you scored.',
          cta: 'Next',
        },
        {
          title: '10. Messaging',
          body: 'Secure in\u2011app messages with each client, for brief between\u2011session contact. Unread counts show on your workspace and in the bell.',
          cta: 'Next',
        },
        {
          title: '11. Insights and analytics',
          body: 'Trends across your caseload: who is improving, who is stalling, engagement levels, and outcome movement over time. Useful for supervision and reviews.',
          cta: 'Next',
        },
        {
          title: '12. Availability',
          body: 'Set your weekly hours and whether you\u2019re accepting new clients. This drives what people see on your public profile and when they can request a session.',
          cta: 'Next',
        },
        {
          title: '13. Public profile',
          body: 'How you work, modalities, specialties, fees, languages and reviews. Everything is editable and saves as you type. Changes to credentials are reviewed by an admin, usually within 24 hours.',
          cta: 'Next',
          spotlight: 'therapist-profile',
        },
        {
          title: '14. Discoverability',
          body: 'Turn on \u201cList me on Find a Therapist\u201d to appear in the public directory. Turn it off any time \u2014 existing clients stay connected either way.',
          cta: 'Next',
        },
        {
          title: '15. Billing and plan',
          body: 'Clients are always free; you pay. Your plan sets how many connected clients you can hold, and you can change it any time from Billing & Plan.',
          cta: 'Next',
        },
        {
          title: '16. Settings and notifications',
          body: 'Choose what you\u2019re emailed and notified about: new connection requests, session requests, messages and client alerts. Everything is off or on per type.',
          cta: 'Next',
        },
        {
          title: 'You\u2019re set up',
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
        body: 'A private space to track how you\u2019re doing, get support in hard moments, and improve over time \u2014 with or without a therapist. Here\u2019s everything, briefly.',
        cta: 'Start the tour',
      },
      {
        title: '1. Home',
        body: 'Your starting point each day: a quick check\u2011in, one personalised plan, a Right now row for sudden moments, and anything waiting for you.',
        cta: 'Next',
        spotlight: 'nav-home',
      },
      {
        title: '2. Quick check\u2011in',
        body: 'Seconds long: how you feel, and optionally what\u2019s on your mind. You can add your own topics. Everything else in TheraLink learns from these.',
        cta: 'Next',
      },
      {
        title: '3. Full check\u2011in',
        body: 'Tap \u201cMore detail\u201d for sleep, energy, what happened and a short reflection. Use it when you have a minute and something to say.',
        cta: 'Next',
      },
      {
        title: '4. Today\u2019s Focus',
        body: 'One short plan built from what you\u2019ve told us \u2014 usually something in the app and something in real life. Tick things off; it adapts to your day, your mood and the time.',
        cta: 'Next',
      },
      {
        title: '5. Right now',
        body: 'Overwhelmed, anxious, overthinking, can\u2019t sleep, numb, lonely, panicky, grieving. Tap one and a guided step starts immediately \u2014 a new option each time until you feel steadier.',
        cta: 'Next',
      },
      {
        title: '6. Thera, your companion',
        body: 'An AI companion that remembers what matters to you and picks up where you left off. Think something through, or just get it off your chest. Thera is support, not a clinician.',
        cta: 'Next',
      },
      {
        title: '7. What Thera remembers',
        body: 'Thera keeps a short memory of the things you\u2019ve said matter \u2014 people, pressures, what helps. You can see and clear it any time under Memory.',
        cta: 'Next',
      },
      {
        title: '8. Journal and reflections',
        body: 'Write freely, or use a prompt matched to the time of day and how you\u2019re feeling. Past entries and check\u2011ins live together in your history.',
        cta: 'Next',
      },
      {
        title: '9. The toolkit',
        body: 'Practical exercises grouped by what they\u2019re for: grounding, thought challenging, TIPP, cold reset, sleep, worry time, self\u2011compassion and more. Each one guides you step by step.',
        cta: 'Next',
      },
      {
        title: '10. Guided tracks',
        body: 'Structured programmes for anxiety, low mood, trauma, burnout, life transitions and more. Short lessons with a practice each time \u2014 plus a low\u2011energy option for hard days.',
        cta: 'Next',
      },
      {
        title: '11. Everyday support',
        body: 'Small things between the big ones: companions to read, an evening ritual to close the day, and gentle nudges when you\u2019ve gone quiet.',
        cta: 'Next',
      },
      {
        title: '12. Saved work',
        body: 'Anything unfinished \u2014 a tool you started, a track lesson, work your therapist assigned \u2014 waits here with a link straight back to it. Mark it done and it goes.',
        cta: 'Next',
      },
      {
        title: '13. Progress',
        body: 'A plain\u2011English answer to \u201cam I getting better?\u201d, then your story: mood and stress over 7, 30 or 90 days, then\u2011and\u2011now comparisons, recovery times, wins and track progress.',
        cta: 'Next',
      },
      {
        title: '14. Your wellbeing score',
        body: 'One number out of 100 built from consistency, mood, recovery and the areas you\u2019ve told us matter. It always explains why it moved \u2014 it\u2019s not a diagnosis.',
        cta: 'Next',
      },
      {
        title: '15. Assessments',
        body: 'Recognised questionnaires (PHQ\u20119, GAD\u20117, WHO\u20115 and others) you can take whenever you like. Scores are explained in plain English and tracked over time.',
        cta: 'Next',
      },
      {
        title: '16. Peer circles',
        body: 'Small moderated groups around a shared experience. Join a waitlist, get placed in a circle, and take part as much or as little as you want.',
        cta: 'Next',
      },
      {
        title: '17. Working with a therapist',
        body: 'Find one in the directory, or connect using an invite from yours. You choose what they see, and you can disconnect at any time \u2014 access ends immediately.',
        cta: 'Next',
      },
      {
        title: '18. Notifications and requests',
        body: 'The bell holds updates; Requests holds anything needing a yes or no \u2014 connection invites and session times. Nothing is ever decided for you.',
        cta: 'Next',
      },
      {
        title: '19. Privacy and safety',
        body: 'TheraLink is private to you. Encrypted, never used to train AI, and nothing reaches a therapist unless you share it. TheraLink is not an emergency service \u2014 in a crisis, use Get help.',
        cta: 'Next',
      },
      {
        title: '20. Settings',
        body: 'Your focus areas, reminders, language, and \u201cHow Thera speaks to you\u201d \u2014 pronouns and tone, so the words fit you. You can also delete your account and all data.',
        cta: 'Next',
      },
      {
        title: 'You\u2019re ready',
        body: 'Start with a check\u2011in \u2014 less than a minute. You can replay this tour any time from Settings.',
        cta: 'Start my first check\u2011in',
        onCta: () => navigate('/check-in'),
      },
    ];
  }, [isTherapist, navigate]);

  useEffect(() => {
    if (!profile?.id) return;
    const key = `${storageKey}:${profile.id}`;
    if (localStorage.getItem(key) === '1' || localStorage.getItem(storageKey) === '1') return;
    const t = setTimeout(() => {
      setVisible(true);
      localStorage.setItem(key, '1');
    }, 900);
    return () => clearTimeout(t);
  }, [profile?.id, storageKey]);

  // Replay on demand from anywhere in the app.
  useEffect(() => {
    const onStart = () => { setStep(0); setVisible(true); };
    window.addEventListener(TOUR_EVENT, onStart);
    return () => window.removeEventListener(TOUR_EVENT, onStart);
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
      {visible && (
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
                      <div className="w-12 h-1 rounded-full bg-primary mx-auto" />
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
                <div className="flex items-center gap-2">
                  {step > 0 && (
                    <Button variant="outline" size="icon" onClick={back} aria-label="Previous step">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  )}
                  <Button className="flex-1 gap-2" variant={isLast ? 'hero' : 'default'} onClick={next}>
                    {current.cta}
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
