import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Check, MessageCircle, UserRound, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSay, withEmphasis } from '@/i18n/plain';
import { keepGuestMoment } from '@/lib/guestMoment';
import { currentReturnRoute } from '@/lib/returnRoute';
import { AnotherMoment } from './AnotherMoment';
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
 * keep it, instead of being dropped on the sign-in page. Feeling worse shows
 * what else could help with an account, with urgent help at the foot.
 */
export function GuestMomentEnd({ momentId, answer, engaged, did, answers }: GuestMomentEndProps) {
  const say = useSay();
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  // Someone trying their first step while signing up goes back to it, with their answers still there.
  const [signUp] = useState(() => { const from = currentReturnRoute(); return from?.startsWith('/onboarding') ? from : null; });
  const tryAnother = (
    <Button asChild variant="outline" className={`${WIDE} mt-3 bg-card`}>
      <Link to={signUp ?? '/try'}>{signUp ? say('Continue') : say('Try another')}</Link>
    </Button>
  );

  const listOf = (rows: [string, LucideIcon][]) => (
    <ul className="mt-6 divide-y divide-card-border overflow-hidden rounded-3xl border border-card-border bg-card">
      {rows.map(([label, Icon]) => (
        <li key={label} className="flex items-center gap-4 px-5 py-3.5 text-[16px] font-medium">
          <Icon className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );

  // The Moment's own "In crisis. Get help now" stays at the foot of this screen, made stronger.
  if (answer === 'worse') {
    return (
      <div className="mx-auto w-full max-w-md text-left">
        <h1 className={HEADING}>{t('reflection.worseTitle')}</h1>
        <p className="mt-4 text-[17px] leading-relaxed">{say('Something else may fit better. You can try it without an account.')}</p>
        <AnotherMoment momentId={momentId} />
        {listOf([[t('newMoments.talkToThera'), MessageCircle], [say('A small plan for each day'), CalendarDays], [say('Find a therapist'), UserRound]])}
        <Button asChild className={`${WIDE} mt-7`}>
          <Link to={signUp ?? '/onboarding'}>{say('Sign up free')}</Link>
        </Button>
        {!signUp && tryAnother}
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
    navigate(signUp ?? '/onboarding');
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
      {kept.length > 0 && listOf(kept.map((label) => [label, Check]))}
      <Button type="button" className={`${WIDE} mt-7`} onClick={keep}>{say('Keep it, free')}</Button>
      {answer === 'same' && <AnotherMoment momentId={momentId} />}
      {tryAnother}
      <p className="mt-6 text-center text-[14px] text-muted-foreground">{say('If you leave now, nothing is kept.')}</p>
    </div>
  );
}
