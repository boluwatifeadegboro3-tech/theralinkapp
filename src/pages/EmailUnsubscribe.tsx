import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Mirrors src/pages/Unsubscribe.tsx's flow exactly: the token-bearing link
// from the email is fetched directly on mount against the edge function,
// which performs the unsubscribe itself (handle-email-unsubscribe, the same
// token-verified pattern as unsubscribe-reengagement). Only the response's
// ok/not-ok status is used here; the branded confirmation is this page.
export default function EmailUnsubscribe() {
  const { t } = useTranslation('common');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) return;
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`;
    fetch(url)
      .then(r => {
        if (r.ok) setStatus('success');
        else setStatus('error');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  const effectiveStatus = token ? status : 'error';

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-background px-4 py-8"
      style={{
        minHeight: '100dvh',
        paddingTop: 'max(2rem, env(safe-area-inset-top))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl border border-border bg-card shadow-sm">
        {effectiveStatus === 'loading' && (
          <>
            <BrandLoader className="w-12 h-12 animate-spin text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{t('unsubscribePage.title')}</h1>
            <p className="text-muted-foreground">{t('unsubscribePage.validatingLink')}</p>
          </>
        )}
        {effectiveStatus === 'success' && (
          <>
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{t('unsubscribePage.title')}</h1>
            <p className="text-muted-foreground">{t('unsubscribePage.successMessage')}</p>
            <Button asChild>
              <Link to="/">{t('unsubscribe.goToTheralink')}</Link>
            </Button>
          </>
        )}
        {effectiveStatus === 'error' && (
          <>
            <XCircle className="w-12 h-12 text-destructive mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{t('unsubscribePage.title')}</h1>
            <p className="text-muted-foreground">{t('unsubscribePage.invalidOrExpired')}</p>
            <Button variant="outline" asChild>
              <Link to="/">{t('unsubscribe.goToTheralink')}</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
