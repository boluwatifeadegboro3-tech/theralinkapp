import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

const DISMISSED_KEY = 'therapist_console_banner_dismissed';

export function TherapistConsoleBanner() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem(DISMISSED_KEY);
    if (!dismissed) setVisible(true);
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISSED_KEY, 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="mb-6 flex items-start gap-4 rounded-xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Stethoscope className="h-5 w-5" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-foreground">{t('therapistBanner.title')}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {t('therapistBanner.description')}
        </p>
        <Button
          size="sm"
          className="mt-3 gap-1.5"
          onClick={() => navigate('/therapist')}
        >
          {t('therapistBanner.openConsole')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <button
        onClick={handleDismiss}
        aria-label={t('aria.dismissBanner', { ns: 'common' })}
        className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
