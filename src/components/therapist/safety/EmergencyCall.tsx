import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { allCountries, countryName } from '@/config/countries';
import { useKnownCountry } from './useKnownCountry';
import { useSay } from '@/i18n/plain';
import { emergencyNumberFor, telHref } from '@/lib/crisisDirectory';
import { keepPhoneOrder } from '@/lib/phoneDirection';
import { dangerPill } from './SafetyParts';

/**
 * The emergency number for where the client is. The country always shows, because
 * the number is only right for that country, and a client can live in another one.
 */
export function EmergencyCall() {
  const say = useSay();
  const { i18n } = useTranslation();
  const country = useKnownCountry();
  const [picked, setPicked] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const code = picked ?? country;
  const number = emergencyNumberFor(code);
  return (
    <div className="space-y-3">
      {number
        ? <a href={telHref(number)} className={dangerPill}><Phone className="mr-2 h-5 w-5" aria-hidden="true" />{say('Call emergency services')}<span className="ml-2">{keepPhoneOrder(number)}</span></a>
        : <Link to="/get-help" className={dangerPill}>{say('See crisis lines and emergency numbers')}</Link>}
      {choosing || !code ? (
        <label className="block text-[15px] font-semibold text-foreground">
          {say('Where are they now?')}
          <select autoFocus={choosing} value={code ?? ''} onChange={(e) => { setPicked(e.target.value); setChoosing(false); }} className="mt-2 block min-h-[52px] w-full rounded-2xl border border-input bg-card px-4 text-[16px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="" disabled />
            {allCountries(i18n.language).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </label>
      ) : (
        <p className="text-center text-[15px] text-foreground">
          {countryName(code, i18n.language)}{' · '}
          <button type="button" onClick={() => setChoosing(true)} className="inline-flex min-h-11 items-center px-1 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('They are somewhere else')}</button>
        </p>
      )}
      {picked && country !== picked && (
        <p className="text-[14px] leading-relaxed text-muted-foreground">{say('Emergency numbers only work inside their own country. If you are not there, call your own local police and ask them to reach help where they are.')}</p>
      )}
    </div>
  );
}
