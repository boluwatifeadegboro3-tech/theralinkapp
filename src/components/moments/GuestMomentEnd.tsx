import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSay, withEmphasis } from '@/i18n/plain';
import { keepGuestMoment } from '@/lib/guestMoment';
import { buildSessionTopicDetail } from '@/lib/sessionTopics';

export type GuestAnswer = 'better' | 'same' | 'worse' | 'skipped';

interface GuestMomentEndProps {
  momentId: string;
  answer: GuestAnswer;
  /** False when every step was skipped, so nothing is claimed or offered to keep. */
  engaged: boolean;
  did: string[];
  answers: { label: string; value: string }[];
}

const HEADING = 'font-display text-[32px] leading-[1.15] text-foreground [&_em]:not-italic [&_em]:text-gold-ink';
const WIDE = 'h-14 w-full rounded-full text-[16px]';

/**
 * How a Moment ends for a visitor without an account: they choose whether to
 * keep it, instead of being dropped on the sign-in page. Feeling worse leads
 * to a person, never to a sign-up.
 */
export function GuestMomentEnd({ momentId, answer, engaged, did, answers }: GuestMomentEndProps) {
  const say = useSay();
  const { t } = useTranslation(['moments', 'common']);
  const navigate = useNavigate();
  const tryAnother = (
    <Button asChild variant="outline" className={`${WIDE} mt-3 bg-card`}>
      <Link to="/try">{say('Try another')}</Link>
    </Button>
  );

  if (answer === 'worse') {
    return (
      <div className="mx-auto w-full max-w-md text-left">
        <h1 className={HEADING}>{t('reflection.worseTitle')}</h1>
        <p className="mb-7 mt-4 text-[17px] leading-relaxed">{say('Talking to a real person can help more than another exercise.')}</p>
        <Button asChild variant="destructive" className={WIDE}>
          <Link to="/get-help">{t('common:nav.getHelpNow')}</Link>
        </Button>
        {tryAnother}
      </div>
    );
  }

  if (!engaged) {
    return (
      <div className="mx-auto w-full max-w-md text-left">
        <h1 className={`${HEADING} mb-6`}>{t('newMoments.paused')}</h1>
        {tryAnother}
      </div>
    );
  }

  const keep = () => {
    keepGuestMoment({
      momentId,
      text: buildSessionTopicDetail({ title: '', lines: [{ label: say('What I did'), value: did.join(', ') }, ...answers] }),
      helped: answer === 'skipped' ? null : answer,
    });
    navigate('/onboarding');
  };
  const kept = [...did.map((label) => label.charAt(0).toUpperCase() + label.slice(1)), ...(answers.length ? [say('Your answers')] : [])];

  return (
    <div className="mx-auto w-full max-w-md text-left">
      <h1 className={HEADING}>{withEmphasis(say('You got through <em>that one.</em>'))}</h1>
      <p className="mt-4 text-[17px] leading-relaxed">
        {answer === 'same'
          ? say('If nothing has changed yet, another one may fit better.')
          : say('Keep these steps for next time, and see what helps you most.')}
      </p>
      {kept.length > 0 && (
        <ul className="mt-6 divide-y divide-card-border overflow-hidden rounded-3xl border border-card-border bg-card">
          {kept.map((label) => (
            <li key={label} className="flex items-center gap-4 px-5 py-3.5 text-[16px] font-medium">
              <Check className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      )}
      <Button type="button" className={`${WIDE} mt-7`} onClick={keep}>{say('Keep it, free')}</Button>
      {tryAnother}
      <p className="mt-6 text-center text-[14px] text-muted-foreground">{say('If you leave now, nothing is kept.')}</p>
    </div>
  );
}
