import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { YOUNG_PEOPLE_LINES } from '@/config/youngPeopleLines';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { useSay, withEmphasis } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { telHref, toCountryCode, urgentLines, type CrisisRow } from '@/lib/crisisDirectory';
import { keepPhoneOrder } from '@/lib/phoneDirection';

const HELP_LINK = 'rounded font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

/** Shown instead of the last sign-up step to someone under 18: people to call, and no account. */
export function Under18Step() {
  const say = useSay();
  const { t } = useTranslation('auth');
  const { country: chosen, suggestion, ready } = useCrisisCountry();
  // Wait for the country they chose before, so a guess never shows in its place.
  const country = ready ? toCountryCode(chosen ?? suggestion) : null;
  const young = country ? YOUNG_PEOPLE_LINES[country] : undefined;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [rows, setRows] = useState<CrisisRow[]>([]);

  // The button they tapped is gone, so reading carries on from here.
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, []);

  // Countries with no young people's line use the stored helplines. If they
  // cannot be read, the emergency number and the full help page still show.
  useEffect(() => {
    if (!country || young) return;
    let cancelled = false;
    void (async () => {
      const { data } = await supabase
        .from('resources')
        .select('id, country, title, description, phone, url, is_global')
        .returns<CrisisRow[]>();
      if (!cancelled && data) setRows(data);
    })();
    return () => { cancelled = true; };
  }, [country, young]);

  const listed = country ? urgentLines(rows, country) : [];
  const emergency = listed[listed.length - 1];
  const cards = !emergency ? [] : [
    ...(young
      ? [{ id: 'young', title: young.name, phone: young.phone, note: say('Free, day or night') }]
      : listed.slice(0, -1).map((l) => ({ id: l.id, title: say(l.title), phone: l.phone, note: l.description ? say(l.description) : '' }))),
    { id: 'emergency', title: say('Emergency services'), phone: young?.emergency ?? emergency.phone, note: say('If you are in danger') },
  ];

  return (
    <div>
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-[34px] leading-[1.1] tracking-tight text-foreground focus:outline-none [&_em]:not-italic [&_em]:text-gold-ink">
        {withEmphasis(say('You deserve <em>real support</em>'))}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        {say("Theralink is only for people aged 18 and over, but you don't have to handle this alone. Talk to an adult you trust, or call someone now.")}
      </p>
      {cards.length > 0 ? (
        <>
          <ul className="mt-6 space-y-3">
            {cards.map((c) => (
              <li key={c.id}>
                <a
                  href={telHref(c.phone)}
                  className="flex items-center justify-between gap-4 rounded-3xl border border-card-border bg-card px-5 py-4 transition-colors hover:border-forest/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="min-w-0">
                    <span className="block text-[17px] font-semibold text-foreground">{c.title}</span>{' '}
                    <span className="mt-0.5 block text-[15px] font-medium text-foreground">{keepPhoneOrder(c.phone)}</span>{' '}
                    {c.note && <span className="block text-[15px] leading-snug text-muted-foreground">{c.note}</span>}
                  </span>{' '}
                  <span className="shrink-0 rounded-full bg-forest px-5 py-2.5 text-[15px] font-semibold text-forest-foreground">{say('Call')}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-center text-[15px]">
            <Link to="/get-help" className={`${HELP_LINK} inline-block py-2.5 text-forest underline underline-offset-4`}>{say('More help, or change country')}</Link>
          </p>
        </>
      ) : ready && (
        <Link to="/get-help" className={`${HELP_LINK} mt-6 flex min-h-[54px] items-center justify-center rounded-full bg-forest px-5 text-base text-forest-foreground`}>
          {t('onboarding.step1.dangerLink', 'Get help now')}
        </Link>
      )}
    </div>
  );
}
