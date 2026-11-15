import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Phone, ExternalLink, Globe, Search, Siren } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { fireMilestone } from '@/lib/milestones';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { countryName, ALL_COUNTRIES } from '@/config/countries';

const COUNTRY_ALIASES: Record<string, string> = { uae: 'AE', uk: 'GB', usa: 'US', 'united states of america': 'US', 'south korea': 'KR' };
function countryFlag(value: string): string {
  const key = value.trim().toLowerCase();
  const code = /^[a-z]{2}$/.test(key)
    ? key.toUpperCase()
    : COUNTRY_ALIASES[key] ?? ALL_COUNTRIES.find((c) => c.name.toLowerCase() === key)?.code;
  if (!code) return '🌍';
  return String.fromCodePoint(...code.split('').map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

interface Resource {
  id: string;
  country: string | null;
  title: string;
  description: string | null;
  phone: string | null;
  url: string | null;
  is_global: boolean;
}

export default function GetHelp() {
  usePageMeta(PAGE_META.getHelp);
  const { t } = useTranslation(['help', 'common']);
  const [resources, setResources] = useState<Resource[]>([]);
  const [resourcesLoading, setResourcesLoading] = useState(true);

  const { user, profile } = useAuth();
  // Shared with CrisisSupport's own search box below, so picking a country
  // once drives every location-based section on this page instead of two
  // independent "which country" states disagreeing with each other.
  const { country: selectedCountry, setCountry: setSelectedCountry } = useCrisisCountry();
  const userCountry = selectedCountry ?? profile?.country ?? null;
  // Only one country's numbers are open at a time, each in its own full-width row.
  const [openCountry, setOpenCountry] = useState<string | null>(null);

  const groundingTips = [
    t('help:grounding.tip1', 'Breathe slowly: inhale 4 seconds, exhale 6 seconds (repeat 5 times).'),
    t('help:grounding.tip2', 'Name 5 things you see, 4 you feel, 3 you hear.'),
    t('help:grounding.tip3', 'Move to a safer, brighter place if possible.'),
  ];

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

    if (data) setResources(data);
    setResourcesLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchResources();
    void fireMilestone('crisis_access');
  }, []);

  const localResources = resources.filter(
    (r) => r.country === userCountry && !r.is_global
  );
  
  const globalResources = resources.filter((r) => r.is_global);
  
  const otherResources = resources.filter(
    (r) => r.country !== userCountry && !r.is_global && r.country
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
                  {t('help:crisis.emergencyNotice', 'If you feel unsafe, are thinking about self-harm, or might hurt someone else, contact your local emergency number immediately. Theralink cannot provide emergency services.')}
                </p>
              </div>
            </div>
          </section>

          {/* Emergency Services Quick Access */}
          <Card className="mb-8 rounded-3xl border border-rust/25 bg-rust/[0.07] shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-2xl font-normal flex items-center gap-2 text-rust">
                <Siren className="h-5 w-5" />
                {t('help:emergency.title')}
              </CardTitle>
              <CardDescription>
                {t('help:emergency.description', 'Call your local emergency number for immediate help with life-threatening situations.')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {emergencyNumbers.map((item) => (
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
                    <span className="text-xs text-muted-foreground">{item.description}</span>
                    </span>
                  </a>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                {t('help:emergency.tapToCall', "Tap a number to call. If you're unsure which to use, try 112 (works in many countries).")}
              </p>
            </CardContent>
          </Card>

          {/* Find support where you are — one section, one country selection,
              shared by the curated panel and the resource lists below it. */}
          <section aria-labelledby="find-support-heading" className="mb-8 space-y-5">
            <h2 id="find-support-heading" className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              {t('help:resources.findSupportHeading', 'Find support where you are')}
            </h2>

            <CrisisSupport country={userCountry} onCountryChange={setSelectedCountry} />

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
                        <p className="text-sm text-muted-foreground mt-1">{resource.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {resource.phone && (
                          <a href={`tel:${resource.phone.replace(/\D/g, '')}`}>
                            <Button variant="soft" size="sm">
                              <Phone className="h-4 w-4" />
                              {resource.phone}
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

          {/* No Local Resources Notice */}
          {userCountry && localResources.length === 0 && (
            <Card>
              <CardContent className="p-5">
                <p className="font-medium text-foreground mb-2">
                  {t('help:resources.varyByCountry', 'Emergency services vary by country.')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t('help:resources.noResourcesNotice', "If you are in immediate danger, contact your local emergency number. We don't have specific crisis resources for {{country}} listed yet.", { country: countryName(userCountry) })}
                </p>

                <div className="space-y-3 mt-4 pt-4 border-t border-border/50">
                  <p className="text-sm font-medium text-foreground">{t('help:resources.howToFind', 'How to find local help:')}</p>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      {t('help:resources.searchTip', 'Search "[your country] crisis hotline" or "mental health helpline"')}
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      {t('help:resources.hospitalTip', 'Contact local hospitals or health services for emergency mental health support')}
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      {t('help:resources.generalEmergencyTip', 'In many countries, general emergency services (like 911, 999, or 112) can help')}
                    </li>
                  </ul>

                  <Button variant="soft" size="sm" className="mt-2" asChild>
                    <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">
                      <Search className="h-4 w-4" />
                      {t('help:resources.findHelpline', 'Find a Helpline (findahelpline.com)')}
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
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
                    const country = r.country || 'Other';
                    if (!acc[country]) acc[country] = [];
                    // Skip repeated listings of the same service and number.
                    const dupe = acc[country].some((x) => x.title === r.title && (x.phone ?? '') === (r.phone ?? ''));
                    if (!dupe) acc[country].push(r);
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
                      <span className="text-2xl leading-none" aria-hidden="true">{countryFlag(country)}</span>
                      <span className="flex-1 text-sm font-semibold text-foreground">{country}</span>
                      <span className="text-xs text-muted-foreground">{countryResources.length}</span>
                    </summary>
                    <div className="space-y-2 px-4 pb-4">
                      {countryResources.map((resource) => (
                        <div key={resource.id} className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{resource.title}</span>
                          {resource.phone && (
                            <Badge variant="outline">{resource.phone}</Badge>
                          )}
                          {resource.url && (
                            <a
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${resource.title} website (opens in new tab)`}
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
          {/* Global Resources */}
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
                      <p className="text-sm text-muted-foreground mt-1">{resource.description}</p>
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

          </section>

          {/* Grounding Tips — a do-this-now action, so it stays with the
              Emergency card rather than interrupting the find-support flow below. */}
          <Card className="mb-8 rounded-3xl border-border/60 bg-sage-pale/40 shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">{t('help:grounding.title')}</CardTitle>
              <CardDescription>
                {t('help:grounding.subtitle')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {groundingTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-foreground">{tip}</span>
                  </li>
                ))}
              </ul>
              <Button variant="soft" className="mt-5 rounded-full" asChild>
                <Link to="/reset">{t('help:grounding.resetCta', 'Try a 60-second reset')}</Link>
              </Button>
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}

function Badge({ children, variant }: { children: React.ReactNode; variant?: string }) {
  return (
    <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
      {children}
    </span>
  );
}
