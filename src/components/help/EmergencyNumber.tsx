import { ChevronRight, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { countryName } from '@/config/countries';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { useAuth } from '@/lib/auth';
import { emergencyNumberFor, telHref, toCountryCode } from '@/lib/crisisDirectory';
import { mentionsSilence } from '@/lib/emergencyWords';
import type { LessonBlock } from '@/lib/lessonText';
import { useSay } from '@/i18n/plain';

/**
 * Under words that say "call your local emergency number": the number itself,
 * for the country the person chose, the one on their profile, or else the one
 * their device's clock suggests. The country is always named, so a wrong guess
 * shows, and can be changed. Without a confirmed number it leads to Get help.
 */
export function EmergencyNumber({ block }: { block: LessonBlock }) {
  const { t } = useTranslation('help');
  const say = useSay();
  const { profile } = useAuth();
  const { country, suggestion } = useCrisisCountry();
  const code = country ?? toCountryCode(profile?.country) ?? toCountryCode(suggestion);
  const number = emergencyNumberFor(code);

  if (!code || !number) {
    return (
      <Link to="/get-help" className="flex min-h-14 items-center gap-3 rounded-2xl border border-rust/40 bg-card px-4 py-3 font-sans text-[16px] font-semibold leading-snug text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Phone className="h-5 w-5 shrink-0 text-rust" aria-hidden="true" />
        <span className="flex-1">{say('See crisis lines and emergency numbers')}</span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
      </Link>
    );
  }
  return (
    <div className="font-sans">
      <a href={telHref(number)} className="flex min-h-16 items-center gap-4 rounded-2xl bg-rust px-5 py-3 text-cream transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-[18px] font-semibold leading-tight">{t('emergency.callNumber', 'Call {{number}}', { number })}</span>
          <span className="block text-[15px] leading-snug">{t('emergency.inCountry', 'Emergency services, {{country}}', { country: countryName(code) })}</span>
        </span>
      </a>
      {code === 'GB' && mentionsSilence(block) && <p className="mt-2 text-[15px] leading-relaxed text-foreground">{say('On a mobile, if you cannot speak, press 55 when asked.')}</p>}
      <Link to="/get-help" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-forest underline underline-offset-4">{say('Change country')}</Link>
    </div>
  );
}
