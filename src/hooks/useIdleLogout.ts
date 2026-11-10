import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import i18n from '@/i18n';

// Generous defaults for a wellbeing app: a check-in or a guided breathing
// exercise can run for several minutes with no mouse/keyboard activity at
// all, so these are deliberately long compared to a typical banking-app
// idle timeout.
const WARNING_AFTER_MS = 28 * 60 * 1000;
const SIGN_OUT_AFTER_MS = 30 * 60 * 1000;
const TICK_MS = 5000;
const ACTIVITY_THROTTLE_MS = 1000;

const ACTIVITY_EVENTS: (keyof WindowEventMap)[] = [
  'mousemove',
  'mousedown',
  'keydown',
  'scroll',
  'touchstart',
  'wheel',
];

interface UseIdleLogoutResult {
  warningOpen: boolean;
  secondsLeft: number;
  stayActive: () => void;
  signOutNow: () => void;
}

/**
 * Signs an inactive session out after SIGN_OUT_AFTER_MS, with a warning
 * dialog starting at WARNING_AFTER_MS. Guards against false positives
 * during a guided Toolkit exercise, where `speechSynthesis` can narrate
 * for minutes with zero DOM events — active narration counts as activity.
 */
export function useIdleLogout(): UseIdleLogoutResult {
  const { user, signOut } = useAuth();
  // Initialized to 0, not Date.now() (impure during render) — the effect
  // below always overwrites this with the real timestamp before anything
  // reads it (onActivity/the interval only fire after the effect has run).
  const lastActivityRef = useRef(0);
  const [warningOpen, setWarningOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const stayActive = useCallback(() => {
    lastActivityRef.current = Date.now();
    setWarningOpen(false);
  }, []);

  const signOutNow = useCallback(() => {
    setWarningOpen(false);
    void signOut();
  }, [signOut]);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the warning dialog on sign-out; warningOpen is otherwise driven imperatively by the activity listener/interval below, not derivable from `user` alone
      setWarningOpen(false);
      return;
    }

    lastActivityRef.current = Date.now();

    const onActivity = () => {
      const now = Date.now();
      if (now - lastActivityRef.current < ACTIVITY_THROTTLE_MS) return;
      lastActivityRef.current = now;
      setWarningOpen((open) => (open ? false : open));
    };

    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, onActivity, { passive: true }));

    const interval = setInterval(() => {
      if (window.speechSynthesis?.speaking) {
        lastActivityRef.current = Date.now();
        return;
      }
      const elapsed = Date.now() - lastActivityRef.current;
      if (elapsed >= SIGN_OUT_AFTER_MS) {
        setWarningOpen(false);
        void signOut().then(() => {
          toast({ title: i18n.t('idleLogout.signedOutToast') });
        });
        return;
      }
      if (elapsed >= WARNING_AFTER_MS) {
        setSecondsLeft(Math.max(0, Math.ceil((SIGN_OUT_AFTER_MS - elapsed) / 1000)));
        setWarningOpen(true);
      }
    }, TICK_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, onActivity));
      clearInterval(interval);
    };
  }, [user, signOut]);

  return { warningOpen, secondsLeft, stayActive, signOutNow };
}
