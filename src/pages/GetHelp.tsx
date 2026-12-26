import { keepPhoneOrder } from '@/lib/phoneDirection';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Phone, ExternalLink, Globe, Siren } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { fireMilestone } from '@/lib/milestones';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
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
  const [resourcesLoading, setResourcesLoading] = useState(true);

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
    setResourcesLoading(false);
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
  const numberCard = (item: (typeof emergencyNumbers)[number]) => (
    <a
      key={item.number}
      href={`tel:${item.number}`}
      className="flex items-center gap-3 p-4 rounded-2xl bg-card/80 border border-transparent hover:border-rust/40 transition-colors"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rust text-cream" aria-hidden="true">
        <Phone className="h-5 w-5" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-display text-2xl leading-none text-rust">{item.number}</span>
        <span className="text-xs font-medium text-foreground">{item.region}</span>
        <span className="text-xs text-muted-foreground">{say(item.description ?? '')}</span>
      </span>
    </a>
  );

  return (
    <div className={`min-h-dvh flex flex-col bg-background ${user ? 'pb-28 md:pb-0' : ''}`}>
      {/* Header */}
      <header className="bg-background">
        <div className="container mx-auto px-4 py-5 flex items-center justify-between">
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
            <TheralinkLogo size="md" />
            <span className="font-display text-2xl tracking-tight text-forest">Theralink</span>
          </Link>
          <SmartBackButton label={user ? t('common:nav.dashboard') : t('common:nav.home')} fallback={user ? '/dashboard' : '/'} />

        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Emergency Notice — always first on this page */}
          <section
            aria-labelledby="crisis-heading"
            role="region"
            className="mb-8"
          >
            <div>
              <div>
                <h1 id="crisis-heading" className="font-display text-[40px] leading-tight tracking-tight text-forest mb-3">{t('help:header.title')}</h1>
                <p className="text-[17px] leading-relaxed text-foreground/80">
                  {t('help:crisis.emergencyNoticeShort', 'In danger right now? Call your local emergency number.')}
                </p>
              </div>
            </div>
          </section>

          {/* Emergency Services Quick Access */}
          <Card className="mb-8 rounded-3xl border border-rust/25 bg-rust/[0.07] shadow-none">
            <CardHeader className="pb-3">
              <h2 className="font-display text-2xl font-normal tracking-tight flex items-center gap-2 text-rust">
                <Siren className="h-5 w-5" />
                {t('help:emergency.title')}
              </h2>
            </CardHeader>
            <CardContent>
              {ownNumber && userCountry ? (
                <>
                  <a
                    href={`tel:${ownNumber}`}
                    className="flex min-h-[72px] items-center gap-4 rounded-2xl bg-rust px-5 py-4 text-cream transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Phone className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="font-display text-[28px] leading-tight">{t('help:emergency.callNumber', 'Call {{number}}', { number: ownNumber })}</span>
                      <span className="text-sm">{t('help:emergency.inCountry', 'Emergency services, {{country}}', { country: countryName(userCountry) })}</span>
                    </span>
                  </a>
                  <details className="mt-3">
                    <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-foreground underline underline-offset-4">
                      {t('help:emergency.elsewhere', 'Somewhere else right now?')}
                    </summary>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">{orderedNumbers.filter((n) => n.number !== ownNumber).map(numberCard)}</div>
                  </details>
                </>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">{orderedNumbers.map(numberCard)}</div>
              )}
            </CardContent>
          </Card>

          <SafetyPlanCard key={user?.id ?? 'guest'} userId={user?.id} />

          <SharedSafetyPlanLink userId={user?.id} />

          <OrgSupportCard enabled={!!profile?.organization_id} />

          {/* Find support where you are — one section, one country selection,
              shared by the curated panel and the resource lists below it. */}
          <section aria-labelledby="find-support-heading" className="mb-8 space-y-5">
            <h2 id="find-support-heading" className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              {t('help:resources.helplinesNearYou', 'Helplines near you')}
            </h2>

            <CrisisSupport country={userCountry} onCountryChange={setSelectedCountry} shownEmergencyNumber={ownNumber} />

          {/* Local Resources */}
          {userCountry && localResources.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                {t('help:resources.inCountry', 'Resources in {{country}}', { country: countryName(userCountry) })}
              </h3>
              <div className="space-y-3">
                {localResources.map((resource) => (
                  <Card key={resource.id}>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-foreground">{resource.title}</h3>
                      {resource.description && (
                        <p className="text-sm text-muted-foreground mt-1">{say(resource.description)}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {resource.phone && (
                          <a href={telHref(resource.phone)}>
                            <Button variant="soft" size="sm">
                              <Phone className="h-4 w-4" />
                              {keepPhoneOrder(resource.phone)}
                            </Button>
                          </a>
                        )}
                        {resource.url && (
                          <a href={resource.url} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm">
                              <ExternalLink className="h-4 w-4" />
                              {t('help:resources.visitWebsite', 'Visit Website')}
                            </Button>
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Other Countries */}
          {otherResources.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">
                {t('help:resources.byCountry', 'Resources by Country')}
              </h3>
              <div className="flex flex-col gap-2">
                {Object.entries(
                  otherResources.reduce((acc, r) => {
                    const country = r.country || say('Other');
                    if (!acc[country]) acc[country] = [];
                    acc[country].push(r);
                    return acc;
                  }, {} as Record<string, Resource[]>)
                ).map(([country, countryResources]) => (
                  <details
                    key={country}
                    open={openCountry === country}
                    onToggle={(e) => {
                      const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                      setOpenCountry((cur) => (isOpen ? country : cur === country ? null : cur));
                    }}
                    className="group rounded-2xl border border-border bg-card open:shadow-sm"
                  >
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl">
                      {countryFlag(country) && <span className="text-2xl leading-none" aria-hidden="true">{countryFlag(country)}</span>}
                      <span className="flex-1 text-sm font-semibold text-foreground">{country}</span>
                      <span className="text-xs text-muted-foreground">{countryResources.length}</span>
                    </summary>
                    <div className="space-y-2 px-4 pb-4">
                      {countryResources.map((resource) => (
                        <div key={resource.id} className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{resource.title}</span>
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
                                <ExternalLink className="h-3 w-3" />
                              </Button>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
          {/* Global Resources (only when there are some) */}
          {(resourcesLoading || globalResources.length > 0) && (
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              {t('help:resources.globalResources', 'Global Resources')}
            </h3>
            {resourcesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 w-1/3 bg-muted rounded animate-pulse" />
                      <div className="h-3 w-2/3 bg-muted rounded animate-pulse" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
            <div className="space-y-3">
              {globalResources.map((resource) => (
                <Card key={resource.id}>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground">{resource.title}</h3>
                    {resource.description && (
                      <p className="text-sm text-muted-foreground mt-1">{say(resource.description)}</p>
                    )}
                      {resource.url && (
                        <Button variant="soft" size="sm" className="mt-3" asChild>
                          <a href={resource.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                            {t('help:resources.visitWebsite', 'Visit Website')}
                          </a>
                        </Button>
                      )}
                  </CardContent>
                </Card>
              ))}
            </div>
            )}
          </div>
          )}

          </section>

        </div>
      </main>
    </div>
  );
}
