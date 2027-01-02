import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

type Audience = 'therapist' | 'client';

// Dark enough behind the words that all three can be read over a pale sky.
const PILL = 'inline-flex min-h-11 max-w-full shrink-0 items-center justify-center rounded-full border px-3 py-1.5 text-center text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white min-[400px]:px-4 min-[400px]:text-[14px]';
const CHOSEN = 'border-white bg-white text-[#1f4736]';
const OTHER = 'border-white/60 bg-[rgba(18,38,29,.66)] text-white hover:bg-[rgba(18,38,29,.8)]';

/** "Choose one to start" on both landing pages: for me, a therapist, or an organisation. */
export function AudiencePicker({ active, onChange }: { active: Audience; onChange: (a: Audience) => void }) {
  const { t } = useTranslation('landing');
  const label = t('clientLanding.chooseOne', 'Choose one to start');
  const choice = (key: Audience, text: string) => (
    <button type="button" aria-pressed={active === key} onClick={() => { if (active !== key) onChange(key); }} className={cn(PILL, active === key ? CHOSEN : OTHER)}>{text}</button>
  );
  return (
    <div>
      <p className="text-[15px] font-semibold text-white [text-shadow:0_1px_8px_rgba(10,24,18,.55)]">{label}</p>
      <div role="group" aria-label={label} className="mt-3 flex flex-wrap gap-1.5 min-[400px]:gap-2">
        {choice('client', t('clientLanding.forMe', 'For me'))}
        {choice('therapist', t('clientLanding.forTherapists', "I'm a therapist"))}
        <Link to="/organisations" className={cn(PILL, OTHER)}>{t('clientLanding.forOrganisations', 'For organisations')}</Link>
      </div>
    </div>
  );
}
