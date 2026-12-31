import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

export const INVITATION_SECOND = 'mt-3 flex min-h-11 w-full items-center justify-center rounded-lg text-[16px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground';

/** One calm page for an invitation with nothing left to answer: what happened, what to do, and a second way on (writing to us, unless `second` says otherwise). */
export function InvitationProblem({ title, body, action, second, onBack }: {
  title: string;
  body: ReactNode;
  action: ReactNode;
  second?: ReactNode;
  onBack: () => void;
}) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  return (
    <main className="flex min-h-[100dvh] flex-col bg-background px-5 pb-10 pt-4">
      <button
        type="button"
        onClick={onBack}
        aria-label={t('invitationPage.back', 'Back')}
        className="flex h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <div className="flex flex-1 items-center pb-16">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-[32px] leading-tight text-foreground">{title}</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">{body}</p>
          <div className="mt-8">{action}</div>
          {second ?? <Link to="/contact" className={INVITATION_SECOND}>{say('Write to us')}</Link>}
        </div>
      </div>
    </main>
  );
}
