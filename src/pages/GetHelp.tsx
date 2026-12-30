import { keepPhoneOrder } from '@/lib/phoneDirection';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ExternalLink, Phone } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { fireMilestone } from '@/lib/milestones';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { HELP_LIST, HelpLineRow } from '@/components/help/HelpLineRow';
import { SafetyPlanCard } from '@/components/help/SafetyPlanCard';
import { SharedSafetyPlanLink } from '@/components/help/SharedSafetyPlanLink';
import { OrgSupportCard } from '@/components/help/OrgSupportCard';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { countryName } from '@/config/countries';
import { cleanCrisisRows, countryFlag, emergencyNumberFor, isShownInVerifiedPanel, rowsForCountry, telHref, toCountryCode, type CrisisRow } from '@/lib/crisisDirectory';
import { useSay } from '@/i18n/plain';

type Resource = CrisisRow;

export default function GetHelp() {
  const say = useSay();
  usePageMeta(PAGE_META.getHelp);
  const { t } = useTranslation(['help', 'common']);
  const [resources, setResources] = useState<Resource[]>([]);

  const { user, profile } = useAuth();
  // Shared with CrisisSupport's own search box below, so picking a country
  // once drives every location-based section on this page instead of two
  // independent "which country" states disagreeing with each other.
  const { country: selectedCountry, setCountry: setSelectedCountry, suggestion } = useCrisisCountry();
  // Profiles can hold a name or a code; one form keeps every section in agreement.
  const userCountry = selectedCountry ?? toCountryCode(profile?.country);
  // Only one country's numbers are open at a time, each in its own full-width row.
  const [openCountry, setOpenCountry] = useState<string | null>(null);

  const emergencyNumbers = [
    { region: t('help:emergency.international', 'International'), number: '112', description: t('help:emergency.worksInEU', 'Works in EU, many other countries') },
    { region: t('help:emergency.usCanada', 'United States & Canada'), number: '911', description: t('help:emergency.policeFireMedical', 'Police, Fire, Medical') },
    { region: t('help:emergency.uk', 'United Kingdom'), number: '999', description: t('help:emergency.emergencyServices', 'Emergency services') },
    { region: t('help:emergency.australia', 'Australia'), number: '000', description: t('help:emergency.emergencyServices', 'Emergency services') },
  ];

  const fetchResources = async () => {
    const { data } = await supabase
      .from('resources')
      .select('*')
      .order('country', { nullsFirst: false });

    if (data) setResources(cleanCrisisRows(data as Resource[]));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchResources();
    void fireMilestone('crisis_access');
  }, []);

  const globalResources = resources.filter((r) => r.is_global);
  const otherResources = resources.filter((r) => !r.is_global && r.country && (!userCountry || toCountryCode(r.country) !== userCountry));

  // Known country: one big number, the rest folded away. Not chosen yet: every
  // number stays visible, with the likeliest one first.
  const ownNumber = emergencyNumberFor(userCountry);
  // Two different emergency numbers side by side would make someone hesitate.
  const localResources = rowsForCountry(resources, userCountry)
    .filter((r) => !isShownInVerifiedPanel(r, userCountry) && !(ownNumber && /^emergency services$/i.test(r.title)));
  const likelyNumber = ownNumber ?? emergencyNumberFor(suggestion);
  const orderedNumbers = [
    ...emergencyNumbers.filter((n) => n.number === likelyNumber),
    ...emergencyNumbers.filter((n) => n.number !== likelyNumber),
  ];
  const otherCountries = Object.entries(
    otherResources.reduce((acc, r) => {
      const country = r.country || say('Other');
      (acc[country] ??= []).push(r);
      return acc;
    }, {} as Record<string, Resource[]>),
  );

  return (
    <div className={`min-h-dvh flex flex-col bg-background ${user ? 'pb-28 md:pb-0' : ''}`}>
      <main className="flex-1">
        <div className="px-4 pb-12 pt-4">
        <div className="max-w-2xl mx-auto">
          <SmartBackButton label="" size="icon" className="-ms-2" ariaLabel={t('common:actions.back')} fallback={user ? '/dashboard' : '/'} />

          {/* The emergency number is always first on this page. */}
          <section aria-labelledby="crisis-heading" className="mb-4 mt-2">
            <h1 id="crisis-heading" className="font-display text-[36px] leading-tight tracking-tight text-foreground">{t('help:header.title')}</h1>
            <p className="mb-5 mt-1.5 text-[17px] leading-relaxed text-muted-foreground">
              {t('help:crisis.emergencyNoticeShort', 'In danger right now? Call your local emergency number.')}
            </p>
            {ownNumber && userCountry ? (
              <a
                href={`tel:${ownNumber}`}
                className="flex min-h-[84px] items-center gap-4 rounded-3xl bg-rust px-5 py-4 text-cream transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Phone className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span className="flex min-w-0 flex-col">
                  <span className="font-display text-[28px] leading-tight">{t('help:emergency.callNumber', 'Call {{number}}', { number: ownNumber })}</span>
                  <span className="text-[15px]">{t('help:emergency.inCountry', 'Emergency services, {{country}}', { country: countryName(userCountry) })}</span>
                </span>
              </a>
            ) : (
              <ul className={HELP_LIST}>
                {orderedNumbers.map((item) => (
                  <li key={item.number}>
                    <a href={`tel:${item.number}`} className="flex min-h-[68px] items-center gap-4 px-4 py-3 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rust text-cream" aria-hidden="true"><Phone className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-semibold text-foreground">{item.region}</span>
                        <span className="block text-[14px] text-muted-foreground">{say(item.description ?? '')}</span>
                      </span>
                      <span className="font-display text-2xl text-rust">{item.number}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <SafetyPlanCard key={user?.id ?? 'guest'} userId={user?.id}>
            <SharedSafetyPlanLink userId={user?.id} />
            <section aria-labelledby="find-support-heading" className="mb-8 mt-8">
              <h2 id="find-support-heading" className="mb-3 px-1 font-display text-[24px] leading-tight text-foreground">{say('Someone to talk to')}</h2>
              <CrisisSupport
                hideDisclaimer
                country={userCountry}
                onCountryChange={setSelectedCountry}
                shownEmergencyNumber={ownNumber}
                moreLines={localResources.map((r) => ({ id: r.id, name: r.title, note: r.description ? say(r.description) : undefined, call: r.phone, url: r.url }))}
              />
            </section>
          </SafetyPlanCard>

          <OrgSupportCard enabled={!!profile?.organization_id} />

          <div className="space-y-4">
          {/* Other countries: one line, until no country is known. */}
          {otherCountries.length > 0 && (
            <details open={!userCountry} className="group/all rounded-2xl border border-border bg-card">
              <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 text-[16px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {t('help:resources.byCountry', 'Resources by Country')}
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open/all:rotate-180" aria-hidden="true" />
              </summary>
              <div className="flex flex-col divide-y divide-border border-t border-border">
                {otherCountries.map(([country, countryResources]) => (
                  <details
                    key={country}
                    open={openCountry === country}
                    onToggle={(e) => {
                      const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                      setOpenCountry((cur) => (isOpen ? country : cur === country ? null : cur));
                    }}
                    className="group"
                  >
                    <summary className="flex cursor-pointer list-none min-h-[52px] items-center gap-3 px-5 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      {countryFlag(country) && <span className="text-2xl leading-none" aria-hidden="true">{countryFlag(country)}</span>}
                      <span className="flex-1 text-[15px] font-medium text-foreground">{country}</span>
                      <span className="text-xs text-muted-foreground">{countryResources.length}</span>
                    </summary>
                    <div className="space-y-3 px-5 pb-4">
                      {countryResources.map((resource) => (
                        <div key={resource.id} className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] text-foreground">{resource.title}</span>
                          {resource.phone && (
                            <a
                              href={telHref(resource.phone)}
                              aria-label={t('help:resources.callTitle', 'Call {{title}} on {{phone}}', { title: resource.title, phone: resource.phone })}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm font-semibold text-foreground hover:bg-muted/60"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              {keepPhoneOrder(resource.phone)}
                            </a>
                          )}
                          {resource.url && (
                            <a
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={say('Open {{title}} website (opens in new tab)', { title: resource.title })}
                            >
                              <Button variant="ghost" size="sm" className="h-6 px-2" aria-hidden="true" tabIndex={-1}>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </details>
          )}

          {globalResources.length > 0 && (
            <ul className={HELP_LIST} aria-label={t('help:resources.globalResources', 'Global Resources')}>
              {globalResources.map((r) => (
                <HelpLineRow key={r.id} line={{ id: r.id, name: r.title, note: r.description ? say(r.description) : undefined, url: r.url }} />
              ))}
            </ul>
          )}
          </div>

          <p className="mt-8 px-1 text-[14px] leading-relaxed text-muted-foreground">{say('Theralink is not an emergency service and is not watched all the time.')}</p>
        </div>
        </div>
      </main>
    </div>
  );
}
