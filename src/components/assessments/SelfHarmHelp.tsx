import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { useAuth } from '@/lib/auth';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { toCountryCode } from '@/lib/crisisDirectory';

/** Real people to contact, shown before anything else after an answer about hurting yourself. */
export function SelfHarmHelp() {
  const { t } = useTranslation('assessments');
  const { profile } = useAuth();
  const { country, setCountry } = useCrisisCountry();
  return (
    <section aria-labelledby="self-harm-help" className="space-y-3 rounded-2xl border border-rust/25 bg-rust/[0.07] p-4">
      <h3 id="self-harm-help" className="font-display text-[22px] leading-tight text-foreground">{t('results.selfHarmTitle', 'You told us you have had thoughts of hurting yourself')}</h3>
      <p className="text-[15px] leading-relaxed text-foreground/85">{t('results.selfHarmBody', 'Thank you for being honest. You deserve support with this, whatever your score says. Please talk to someone today. If you might act on these thoughts, call emergency services now.')}</p>
      <CrisisSupport compact hideDisclaimer country={country ?? toCountryCode(profile?.country)} onCountryChange={setCountry} />
      <Link to="/get-help" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-foreground underline underline-offset-4">{t('results.selfHarmPlan', 'Open crisis help and my safety plan')}</Link>
    </section>
  );
}
