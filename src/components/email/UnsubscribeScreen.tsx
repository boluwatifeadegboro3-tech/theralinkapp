import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';

type Status = 'loading' | 'done' | 'expired' | 'failed';

/**
 * Where an unsubscribe link in an email lands. The link itself does the work:
 * its token goes straight to the function that turns those emails off. A link
 * that has run out leads on to the person's email choices, and a request that
 * never got an answer is never called a run-out link.
 */
export function UnsubscribeScreen({ endpoint, done }: { endpoint: string; done: string }) {
  const say = useSay();
  const { t } = useTranslation('common');
  const [params] = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState<Status>(token ? 'loading' : 'expired');

  const send = useCallback(() => {
    if (!token) return;
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${endpoint}?token=${encodeURIComponent(token)}`)
      .then((r) => setStatus(r.ok ? 'done' : r.status >= 500 ? 'failed' : 'expired'))
      .catch(() => setStatus('failed'));
  }, [endpoint, token]);

  useEffect(() => { send(); }, [send]);

  return (
    <main className="flex min-h-[100dvh] items-center bg-background px-6 py-10">
      <div className="w-full">
        <div className="mx-auto w-full max-w-md">
          {status === 'loading' && <div className="flex justify-center"><BrandLoader /><span className="sr-only" role="status">{t('unsubscribe.processingTitle')}</span></div>}
          {status === 'failed' && <LoadFailed onRetry={() => { setStatus('loading'); send(); }} />}
          {(status === 'done' || status === 'expired') && (
            <>
              <h1 className="font-display text-[34px] leading-tight text-foreground">
                {status === 'done' ? t('unsubscribe.successTitle') : say('This link has run out')}
              </h1>
              <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
                {status === 'done' ? done : say('You can still choose which emails you get, in your settings.')}
              </p>
              <Button asChild className="mt-8 h-12 w-full rounded-full text-[16px]">
                {status === 'done'
                  ? <Link to="/">{t('unsubscribe.goToTheralink')}</Link>
                  : <Link to="/settings/notifications">{say('Choose my emails')}</Link>}
              </Button>
              <Link
                to={status === 'done' ? '/settings/notifications' : '/contact'}
                className="mt-3 flex min-h-11 items-center justify-center text-[16px] font-semibold text-forest dark:text-foreground"
              >
                {status === 'done' ? say('Choose my emails') : say('Write to us')}
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
