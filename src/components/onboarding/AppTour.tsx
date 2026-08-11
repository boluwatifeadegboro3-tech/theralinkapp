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
          body: 'A short walkthrough of how you\u2019ll run your practice here: clients, sessions, everyday support and getting discovered.',
          cta: 'Start the tour',
        },
        {
          title: '1. Your workspace',
          body: 'Everything starts on your workspace: clients needing attention, today\u2019s sessions, new requests and unread messages. On desktop and tablet the side menu keeps every area one click away.',
          cta: 'Next',
          spotlight: 'therapist-dashboard',
        },
        {
          title: '2. Adding clients',
          body: (
            <ul className="text-left space-y-2 text-sm text-muted-foreground">
              <li>• <strong className="text-foreground">Invite link</strong> \u2014 reusable, share it with anyone. It reconnects a code after each use.</li>
              <li>• <strong className="text-foreground">Email invite</strong> \u2014 existing users get it in\u2011app; new users get a sign\u2011up link that auto\u2011connects them.</li>
              <li>• <strong className="text-foreground">External clients</strong> \u2014 people not on TheraLink can still be tracked with notes and assignments.</li>
            </ul>
          ),
          cta: 'Next',
          spotlight: 'therapist-invite',
        },
        {
          title: '3. Between sessions',
          body: 'Clients log check\u2011ins, reflections and tool work. You see only what they choose to share, plus risk signals. The pre\u2011session digest summarises what changed since you last met.',
          cta: 'Next',
          spotlight: 'therapist-clients',
        },
        {
          title: '4. Sessions and notes',
          body: 'Schedule or accept sessions from Sessions (Today, Upcoming, Past), run them by video, then write SOAP\u2011style notes against the client record.',
          cta: 'Next',
        },
        {
          title: '5. Assign work',
          body: 'Send a client a specific tool, guided track or assessment. It lands in their saved work with a direct link, and completions come back to you.',
          cta: 'Next',
        },
        {
          title: '6. Alerts and priorities',
          body: 'Green, amber and red flags tell you who needs attention first: mood drops, missed check\u2011ins, risk language or rising assessment scores.',
          cta: 'Next',
        },
        {
          title: '7. Getting discovered',
          body: 'Turn on discoverability and complete your public profile \u2014 how you work, modalities, fees, availability and specialties. Verification changes are reviewed by an admin, usually within 24 hours.',
          cta: 'Next',
          spotlight: 'therapist-profile',
        },
        {
          title: 'You\u2019re set up',
          body: 'Complete your profile now so clients can find you. You can replay this tour any time from your profile settings.',
          cta: 'Open my profile',
          onCta: () => navigate('/therapist?tab=profile'),
        },
      ];
    }
    return [
      {
        showLogo: true,
        title: 'Welcome to TheraLink',
        body: 'A private space to track how you\u2019re doing, get support in hard moments, and improve over time \u2014 with or without a therapist.',
        cta: 'Start the tour',
      },
      {
        title: '1. Home is your starting point',
        body: 'Each day you\u2019ll find a quick check\u2011in, one personalised plan (Today\u2019s Focus), and a Right now row for moments when something hits suddenly.',
        cta: 'Next',
        spotlight: 'nav-home',
      },
      {
        title: '2. Checking in',
        body: 'A quick check\u2011in takes seconds: how you feel and what\u2019s carrying you. The fuller check\u2011in adds context. This is what everything else learns from.',
        cta: 'Next',
      },
      {
        title: '3. Today\u2019s Focus',
        body: 'One short plan built from what you\u2019ve told us \u2014 usually a mix of something in the app and something in real life. Tick things off; it adapts as your day and mood change.',
        cta: 'Next',
      },
      {
        title: '4. Right now',
        body: 'Overwhelmed, anxious, overthinking, can\u2019t sleep, numb, lonely, panicky. Tap one and you get a guided step immediately \u2014 and a new option each time until you feel steadier.',
        cta: 'Next',
      },
      {
        title: '5. Thera, your companion',
        body: 'Thera remembers what matters to you and can pick up where you left off. Ask for help thinking something through, or just get it off your chest. Thera is support, not a clinician.',
        cta: 'Next',
      },
      {
        title: '6. Tools and tracks',
        body: (
          <ul className="text-left space-y-2 text-sm text-muted-foreground">
            <li>• <strong className="text-foreground">Therapeutic tools</strong> \u2014 grounding, thought challenging, TIPP, sleep, worry time and more.</li>
            <li>• <strong className="text-foreground">Guided tracks</strong> \u2014 multi\u2011week programmes for anxiety, low mood, trauma and burnout.</li>
            <li>• <strong className="text-foreground">Journal</strong> \u2014 anything reflective opens here.</li>
          </ul>
        ),
        cta: 'Next',
      },
      {
        title: '7. Saved work',
        body: 'Anything unfinished \u2014 a tool you started, a track lesson, prep for a session \u2014 waits in Saved work with a link straight back to it. Mark it Done and it disappears.',
        cta: 'Next',
      },
      {
        title: '8. Progress',
        body: 'A plain\u2011English answer to \u201cam I getting better?\u201d, then your story month by month: mood trends, wins, patterns and what changed. No scores or diagnoses.',
        cta: 'Next',
      },
      {
        title: '9. Working with a therapist',
        body: 'Find one in the directory, or connect with an invite from yours. You choose what they see, and you can disconnect at any time \u2014 access ends immediately for both of you.',
        cta: 'Next',
      },
      {
        title: '10. Your privacy',
        body: 'TheraLink is private to you. Your data is encrypted, never used to train AI, and nothing is shared with a therapist unless you share it. TheraLink is not an emergency service \u2014 if you\u2019re in crisis, use Get help.',
        cta: 'Next',
      },
      {
        title: 'You\u2019re ready',
        body: 'Start with a check\u2011in \u2014 it takes less than a minute. You can replay this tour any time from your profile.',
        cta: 'Start my first check\u2011in',
        onCta: () => navigate('/check-in'),
      },
    ];
  }, [isTherapist, navigate]);

  useEffect(() => {
    if (!profile?.created_at) return;
    if (localStorage.getItem(storageKey) === '1') return;
    const ageMs = Date.now() - new Date(profile.created_at).getTime();
    if (ageMs > 24 * 60 * 60 * 1000) {
      localStorage.setItem(storageKey, '1');
      return;
    }
    const t = setTimeout(() => {
      setVisible(true);
      localStorage.setItem(storageKey, '1');
    }, 800);
    return () => clearTimeout(t);
  }, [profile?.created_at, storageKey]);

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
              <div className="flex items-center justify-between px-5 pt-5 pb-0">
                <div className="flex gap-1.5">
                  {steps.map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/40' : 'w-3 bg-muted',
                      )}
                    />
                  ))}
                </div>
                <button
                  onClick={dismiss}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md"
                  aria-label="Close tour"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-5">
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
