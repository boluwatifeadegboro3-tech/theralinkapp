import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Plus, Share } from 'lucide-react';
import { useStandalone } from '@/hooks/useStandalone';
import { useBackToClose } from '@/hooks/useBackToClose';

const VISIT_COUNT_KEY = 'tl_visit_count';
const DISMISSED_AT_KEY = 'tl_a2hs_dismissed_at';
const DISMISSED_AT_VISIT_KEY = 'tl_a2hs_dismissed_at_visit';
const INSTALLED_KEY = 'tl_a2hs_installed';
const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MIN_VISITS = 2;
// If the user dismissed once, gently re-surface the prompt on the 5th visit.
const RESHOW_AT_VISIT = 5;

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
  const { t } = useTranslation('common');
  const standalone = useStandalone();
  const [show, setShow] = useState(false);
  const [iosHint, setIosHint] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  // Reserve the banner's footprint as bottom padding on #root (via a CSS
  // var) instead of letting it float over page content — otherwise, on a
  // page with no bottom nav (e.g. the logged-out landing page), it can sit
  // directly on top of whatever's last on screen, like the hero CTA.
  useEffect(() => {
    if (!show) {
      document.documentElement.style.setProperty('--a2hs-banner-height', '0px');
      return;
    }
    const el = bannerRef.current;
    if (!el) return;
    const update = () => {
      const height = Math.max(0, window.innerHeight - el.getBoundingClientRect().top);
      document.documentElement.style.setProperty('--a2hs-banner-height', `${height}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
      document.documentElement.style.setProperty('--a2hs-banner-height', '0px');
    };
  }, [show, iosHint, deferred]);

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

    let visits = 0;
    let dismissedAt = 0;
    let dismissedAtVisit = 0;
    let installed = false;
    try {
      visits = Number(localStorage.getItem(VISIT_COUNT_KEY) ?? '0');
      dismissedAt = Number(localStorage.getItem(DISMISSED_AT_KEY) ?? '0');
      dismissedAtVisit = Number(localStorage.getItem(DISMISSED_AT_VISIT_KEY) ?? '0');
      installed = localStorage.getItem(INSTALLED_KEY) === '1';
    } catch {}

    if (installed) return;
    if (visits < MIN_VISITS) return;

    // Re-surface on the Nth visit even inside the cooldown window, exactly once.
    const eligibleReshow = dismissedAtVisit > 0 && visits >= RESHOW_AT_VISIT && visits > dismissedAtVisit;
    if (dismissedAt && Date.now() - dismissedAt < COOLDOWN_MS && !eligibleReshow) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt as EventListener);

    // iOS Safari never fires beforeinstallprompt — show hint after a short delay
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

  // Android hardware back / iOS swipe back dismisses the banner instead of
  // navigating away from the underlying screen.
  useBackToClose(show, dismiss);

  const install = async () => {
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
    <div
      ref={bannerRef}
      className="fixed left-0 right-0 z-40 px-3 pointer-events-none"
      style={{
        bottom: 'calc(var(--bottom-nav-height) + 8px + env(safe-area-inset-bottom))',
      }}
      role="dialog"
      aria-label={t('addToHomeBanner.ariaLabel')}
    >
      <div
        className="pointer-events-auto mx-auto max-w-md rounded-2xl border bg-cream shadow-md px-4 py-3 flex items-start gap-3"
        style={{ borderColor: 'hsl(var(--cream-deep))', color: 'hsl(var(--forest))' }}
      >
        <div
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--cream))' }}
        >
          <Plus className="w-5 h-5" strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0 pr-1">
          <p className="text-sm font-medium leading-snug break-words" style={{ color: 'hsl(var(--forest))' }}>
            {t('addToHomeBanner.title')}
          </p>
          {iosHint ? (
            <p className="mt-1 text-xs leading-relaxed break-words" style={{ color: 'hsl(var(--sage))' }}>
              {t('addToHomeBanner.iosHintBefore')}{' '}
              <Share
                className="inline-block align-[-2px] w-3.5 h-3.5 mx-0.5"
                aria-hidden="true"
              />{' '}
              {t('addToHomeBanner.iosHintAfter')}
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed break-words" style={{ color: 'hsl(var(--sage))' }}>
              {t('addToHomeBanner.tagline')}
            </p>
          )}
          {!iosHint && deferred && (
            <button
              type="button"
              onClick={install}
              className="mt-2 text-xs font-medium underline tap-press"
              style={{ color: 'hsl(var(--sage))' }}
            >
              {t('addToHomeBanner.addToHomeScreen')}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t('addToHomeBanner.dismiss')}
          className="shrink-0 -mr-1 w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 tap-press"
          style={{ color: 'hsl(var(--ink-soft))' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
