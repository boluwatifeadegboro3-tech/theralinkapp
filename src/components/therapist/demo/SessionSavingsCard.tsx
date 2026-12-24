import { Trans, useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';
import { useSay } from '@/i18n/plain';

interface Props {
  minutes?: number;
  variant?: 'hero' | 'footer';
}

export function SessionSavingsCard({ minutes = 12, variant = 'hero' }: Props) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  if (variant === 'footer') {
    return (
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center gap-3">
        <Clock className="h-5 w-5 text-primary shrink-0" />
        <p className="text-sm text-foreground">
          <Trans i18nKey="sessionSavingsCard.footer" t={t} values={{ minutes }}>
            {say('Reading this digest = ')}<span className="font-semibold">{say('~{{minutes}} minutes saved', { minutes })}</span>{say(' at the start of your session.')}
          </Trans>
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
      <div className="flex items-start gap-3">
        <Clock className="h-5 w-5 text-primary shrink-0 mt-1" />
        <p className="text-lg leading-snug text-foreground">
          <Trans i18nKey="sessionSavingsCard.hero" t={t}>
            {say('Therapists save ')}<span className="font-semibold text-primary">{say('~10–15 minutes')}</span>{say(" per session by reading Theralink's before your session digest instead of asking clients to recap.")}
          </Trans>
        </p>
      </div>
    </div>
  );
}
