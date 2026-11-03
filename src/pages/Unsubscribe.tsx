import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Unsubscribe() {
  const { t } = useTranslation('common');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) return;
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/unsubscribe-reengagement?token=${encodeURIComponent(token)}`;
    fetch(url)
      .then(r => {
        if (r.ok) setStatus('success');
        else setStatus('error');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  const effectiveStatus = token ? status : 'error';

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl border border-border bg-card shadow-sm">
        {effectiveStatus === 'loading' && (
          <>
            <BrandLoader className="w-12 h-12 animate-spin text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{t('unsubscribe.processingTitle')}</h1>
            <p className="text-muted-foreground">{t('unsubscribe.processingBody')}</p>
          </>
        )}
        {effectiveStatus === 'success' && (
          <>
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{t('unsubscribe.successTitle')}</h1>
            <p className="text-muted-foreground">
              {t('unsubscribe.successBody')}
            </p>
            <Button asChild>
              <Link to="/">{t('unsubscribe.goToTheralink')}</Link>
            </Button>
          </>
        )}
        {effectiveStatus === 'error' && (
          <>
            <XCircle className="w-12 h-12 text-destructive mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{t('unsubscribe.errorTitle')}</h1>
            <p className="text-muted-foreground">
              {t('unsubscribe.errorBody')}
            </p>
            <Button variant="outline" asChild>
              <Link to="/">{t('unsubscribe.goToTheralink')}</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
