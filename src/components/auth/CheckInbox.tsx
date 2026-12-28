import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';

/** The email service refuses another email to the same address within a minute. */
const WAIT_SECONDS = 60;

/** "Check your inbox", in place of the form once an email is on its way. */
export function CheckInbox({ address, problem, onSendAgain }: {
  address: string;
  problem: string | null;
  onSendAgain: () => Promise<void>;
}) {
  const { t } = useTranslation('auth');
  const say = useSay();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [wait, setWait] = useState(WAIT_SECONDS);
  const [sending, setSending] = useState(false);

  // The form just disappeared, so say where we are now.
  useEffect(() => { headingRef.current?.focus(); }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const sendAgain = async () => {
    setSending(true);
    try { await onSendAgain(); } finally {
      setSending(false);
      setWait(WAIT_SECONDS);
    }
  };

  return (
    <div className="w-full max-w-md pt-2 text-center lg:pt-0 [@media(min-height:740px)]:max-lg:pt-20">
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-3xl leading-tight tracking-tight text-foreground focus:outline-none min-[360px]:text-[34px] md:text-4xl">
        <Trans t={t} i18nKey="authPage.checkInbox" components={{ em: <em className="font-light not-italic text-gold-ink" /> }} />
      </h2>
      <p className="mx-auto mt-4 max-w-[19rem] text-balance text-[17px] leading-relaxed text-muted-foreground">
        {t('authPage.linkOnItsWay')}{' '}
        <strong className="block break-words font-semibold text-foreground"><bdi>{address}</bdi></strong>
      </p>
      {problem && <p role="alert" className="mt-5 text-[15px] text-destructive">{problem}</p>}
      <Button
        type="button"
        variant="outline"
        onClick={() => void sendAgain()}
        disabled={sending || wait > 0}
        className="mt-8 h-auto min-h-[54px] w-full whitespace-normal rounded-full border-border bg-card py-2.5 text-base font-semibold text-foreground disabled:text-muted-foreground disabled:opacity-100"
      >
        {sending ? say('Sending…') : say('Send again')}
        {!sending && wait > 0 && <span className="tabular-nums" aria-hidden="true">({wait})</span>}
      </Button>
      <p className="mt-14 text-[15px] [@media(min-height:740px)]:max-lg:mt-32 text-muted-foreground">
        {t('onboarding.step1.dangerLine')}{' '}
        <Link to="/get-help" className="inline-block rounded py-2.5 font-semibold text-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('onboarding.step1.dangerLink')}
        </Link>
      </p>
    </div>
  );
}
