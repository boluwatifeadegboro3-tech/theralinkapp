import { useEffect, useRef, useState } from 'react';
import { X, Download, Share } from 'lucide-react';
import { useStandalone } from '@/hooks/useStandalone';
import { Button } from '@/components/ui/button';

const VISIT_COUNT_KEY = 'tl_visit_count';
const DISMISSED_AT_KEY = 'tl_a2hs_dismissed_at';
const DISMISSED_AT_VISIT_KEY = 'tl_a2hs_dismissed_at_visit';
const INSTALLED_KEY = 'tl_a2hs_installed';
const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as any).MSStream;
}

function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 1023.98px)').matches;
}

/**
 * Soft, dismissible "Add to Home Screen" banner.
 * - Shows after >= 2 visits on mobile
 * - Hides when installed (standalone) or recently dismissed (30d)
 * - Uses native beforeinstallprompt where available; iOS gets Share instructions
 */
export function AddToHomeBanner() {
  const standalone = useStandalone();
  const [show, setShow] = useState(false);
  const [iosHint, setIosHint] = useState(false);
  const [showIosSteps, setShowIosSteps] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  // Track visit count once per session
  useEffect(() => {
    try {
      if (sessionStorage.getItem('tl_visit_counted') === '1') return;
      const next = Number(localStorage.getItem(VISIT_COUNT_KEY) ?? '0') + 1;
      localStorage.setItem(VISIT_COUNT_KEY, String(next));
      sessionStorage.setItem('tl_visit_counted', '1');
    } catch {}
  }, []);

  useEffect(() => {
    if (standalone) {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch {}
      return;
    }
    if (!isMobile()) return;

    let dismissedAt = 0;
    let installed = false;
    try {
      dismissedAt = Number(localStorage.getItem(DISMISSED_AT_KEY) ?? '0');
      installed = localStorage.getItem(INSTALLED_KEY) === '1';
    } catch {}

    if (installed) return;
    if (dismissedAt && Date.now() - dismissedAt < COOLDOWN_MS) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt as EventListener);

    // iOS Safari never fires beforeinstallprompt, so the notice reveals the
    // native Share instruction when tapped.
    const t = window.setTimeout(() => {
      if (isIOS()) {
        setIosHint(true);
        setShow(true);
      }
    }, 800);

    const onInstalled = () => {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch {}
      setShow(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt as EventListener);
      window.removeEventListener('appinstalled', onInstalled);
      window.clearTimeout(t);
    };
  }, [standalone]);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()));
      const v = Number(localStorage.getItem(VISIT_COUNT_KEY) ?? '0');
      localStorage.setItem(DISMISSED_AT_VISIT_KEY, String(v));
    } catch {}
    setShow(false);
  };

  const install = async () => {
    if (iosHint) {
      setShowIosSteps(true);
      return;
    }
    if (deferred) {
      try {
        await deferred.prompt();
        const { outcome } = await deferred.userChoice;
        if (outcome === 'accepted') {
          try { localStorage.setItem(INSTALLED_KEY, '1'); } catch {}
        }
      } catch {}
      setShow(false);
    }
  };

  if (!show) return null;

  return (
    <aside
      className="border-b border-border bg-surface-warm px-4 py-3 md:hidden"
      role="region"
      aria-label="Add Theralink to your home screen"
    >
      <div className="mx-auto flex max-w-[720px] items-center gap-2.5">
        <Button
          type="button"
          variant="ghost"
          onClick={install}
          className="h-auto min-h-10 flex-1 justify-start whitespace-normal px-2 py-2 text-left text-sm font-medium leading-snug text-foreground"
        >
          <Download className="h-4 w-4 text-primary" aria-hidden="true" />
          Tap here to add Theralink to your Home Screen for the best experience.
        </Button>
        <Button type="button" variant="ghost" size="icon" onClick={dismiss} aria-label="Dismiss" className="h-9 w-9 shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </div>
      {showIosSteps && (
        <p className="mx-auto mt-1 flex max-w-[720px] items-center justify-center gap-1.5 px-2 text-xs text-muted-foreground">
          <Share className="h-3.5 w-3.5" aria-hidden="true" />
          Tap Share, then Add to Home Screen.
        </p>
      )}
    </aside>
  );
}
