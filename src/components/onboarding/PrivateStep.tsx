import { Lock, UserRound } from 'lucide-react';
import { useTranslation, Trans } from 'react-i18next';
import { Checkbox } from '@/components/ui/checkbox';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';

type Props = {
  /** Null until answered. */
  adult: boolean | null;
  onAdult: (adult: boolean) => void;
  understood: boolean;
  onUnderstood: (understood: boolean) => void;
};

/** Last sign-up step: what is private, their age, and what Theralink is not. */
export function PrivateStep({ adult, onAdult, understood, onUnderstood }: Props) {
  const say = useSay();
  const { t } = useTranslation('auth');
  const points = [
    { icon: Lock, text: say('We only read what you write if safety or the law requires it.') },
    // Safety alerts reach a connected therapist whatever is shared, so never say they see "only" what is chosen.
    { icon: UserRound, text: say('You choose what you share with a therapist.') },
  ];
  return (
    <div>
      <h2 className="font-display text-[34px] leading-[1.1] tracking-tight text-foreground">
        <Trans i18nKey="onboarding.step7.heading" t={t} components={{ 1: <em className="not-italic text-gold-ink" /> }} />
      </h2>
      <ul className="mt-5 divide-y divide-card-border rounded-3xl border border-card-border bg-card px-5">
        {points.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3.5 py-4 text-base leading-snug text-foreground">
            <Icon className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>

      <fieldset className="mt-6">
        <legend className="mb-2.5 text-base font-semibold text-foreground">{t('onboarding.step7.ageQuestion')}</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {([[true, say('18 or over')], [false, say('Under 18')]] as const).map(([value, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={adult === value}
              onClick={() => onAdult(value)}
              className={cn(
                'min-h-[50px] rounded-full border px-4 py-2 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                adult === value ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:border-forest/50',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      {adult === false && (
        <div role="status" className="mt-4 space-y-3 rounded-2xl border border-card-border bg-card p-4">
          <p className="text-sm font-medium text-foreground">{t('onboarding.step6.under18Title', 'Theralink is for people aged 18 and over')}</p>
          <p className="text-sm text-muted-foreground">
            {t('onboarding.step6.under18Body', "We're sorry we can't make you an account. If something is weighing on you, please talk to an adult you trust, like a parent, teacher or school counsellor. If you need someone right now, these services can help.")}
          </p>
          <CrisisSupport compact />
        </div>
      )}

      <label htmlFor="eligibility" className="mt-5 flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-foreground">
        <Checkbox id="eligibility" className="mt-0.5 border-muted-foreground" checked={understood} onCheckedChange={(c) => onUnderstood(c === true)} />
        <span>{say('I understand Theralink is not a crisis service or a replacement for professional care, and no one monitors it.')}</span>
      </label>
    </div>
  );
}
