import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, X, Smartphone, Share } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';

// ─── Inline nudge (shown once inside the dashboard, iOS-aware) ───────────────

function isIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function isStandaloneMode() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

const NUDGE_KEY = 'pwa-nudge-dismissed';

export function InlinePWANudge() {
  const { t } = useTranslation('common');
  const [dismissed, setDismissed] = useState(() =>
    localStorage.getItem(NUDGE_KEY) === 'true'
  );
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    setStandalone(isStandaloneMode());
  }, []);

  if (dismissed || standalone) return null;

  const ios = isIOS();

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(NUDGE_KEY, 'true');
  };

  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-start gap-3 mb-4">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
        {ios ? (
          <Share className="h-4 w-4 text-primary" />
        ) : (
          <Smartphone className="h-4 w-4 text-primary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground leading-snug">
          {t('installPrompt.inlineTitle')}
        </p>
        {ios ? (
          <p className="text-xs text-muted-foreground mt-0.5">
            <Trans
              t={t}
              i18nKey="installPrompt.iosInstructions"
              components={{
                1: <span className="font-medium text-foreground" />,
                2: <span className="font-medium text-foreground" />,
              }}
            />
          </p>
        ) : (
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('installPrompt.androidInstruction')}
          </p>
        )}
      </div>
      <button
        onClick={handleDismiss}
        className="text-muted-foreground hover:text-foreground p-1 shrink-0"
        aria-label={t('aria.dismissInstallPrompt')}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ─── Floating prompt (Chrome / Android — triggered by beforeinstallprompt) ───

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const { t } = useTranslation('common');
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem('install-prompt-dismissed') === 'true';
  });

  useEffect(() => {
    // Check if already installed as PWA
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;

    if (isStandalone || dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [dismissed]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setDismissed(true);
    localStorage.setItem('install-prompt-dismissed', 'true');
  };

  if (!showPrompt || !deferredPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 animate-in slide-in-from-bottom-4 duration-300 pointer-events-none">
      <div className="bg-card border border-border rounded-xl shadow-lg p-4 pointer-events-auto">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Smartphone className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-foreground mb-0.5">{t('installPrompt.floatingTitle')}</p>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              {t('installPrompt.floatingDescription')}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="hero" onClick={handleInstall} className="gap-1.5">
                <Download className="h-3.5 w-3.5" />
                {t('installPrompt.install')}
              </Button>
              <Button size="sm" variant="ghost" onClick={handleDismiss}>
                {t('installPrompt.notNow')}
              </Button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-muted-foreground hover:text-foreground p-1 shrink-0"
            aria-label={t('aria.dismissInstallPrompt')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
