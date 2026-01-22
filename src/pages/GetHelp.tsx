import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Phone, ExternalLink, Globe, ArrowLeft, Search, Shield, Siren } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

interface Resource {
  id: string;
  country: string | null;
  title: string;
  description: string | null;
  phone: string | null;
  url: string | null;
  is_global: boolean;
}

const groundingTips = [
  'Breathe slowly: inhale 4 seconds, exhale 6 seconds (repeat 5 times).',
  'Name 5 things you see, 4 you feel, 3 you hear.',
  'Move to a safer, brighter place if possible.',
];

// Common emergency numbers by region
const emergencyNumbers = [
  { region: 'International', number: '112', description: 'Works in EU, many other countries' },
  { region: 'United States & Canada', number: '911', description: 'Police, Fire, Medical' },
  { region: 'United Kingdom', number: '999', description: 'Emergency services' },
  { region: 'Australia', number: '000', description: 'Emergency services' },
];

export default function GetHelp() {
  usePageMeta(PAGE_META.getHelp);
  const [resources, setResources] = useState<Resource[]>([]);
  const [userCountry, setUserCountry] = useState<string | null>(null);

  const { user, profile, loading: authLoading } = useAuth();

  useEffect(() => {
    fetchResources();
    if (profile?.country) {
      setUserCountry(profile.country);
    }
  }, [profile]);

  const fetchResources = async () => {
    const { data } = await supabase
      .from('resources')
      .select('*')
      .order('country', { nullsFirst: false });

    if (data) setResources(data);
  };

  const localResources = resources.filter(
    (r) => r.country === userCountry && !r.is_global
  );
  
  const globalResources = resources.filter((r) => r.is_global);
  
  const otherResources = resources.filter(
    (r) => r.country !== userCountry && !r.is_global && r.country
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
            <TheralinkLogo size="md" />
            <span className="text-xl font-bold text-foreground">THERALINK</span>
          </Link>
          <Link to={user ? '/dashboard' : '/'}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {user ? 'Dashboard' : 'Home'}
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Emergency Notice */}
          <div className="mb-8 p-6 bg-destructive/10 border-2 border-destructive/30 rounded-xl">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-destructive mb-2">Get Help Now</h1>
                <p className="text-foreground">
                  If you feel unsafe, are thinking about self-harm, or might hurt someone else, 
                  contact your local emergency number immediately. THERALINK cannot provide emergency services.
                </p>
              </div>
            </div>
          </div>

          {/* Emergency Services Quick Access */}
          <Card className="mb-8 border-2 border-destructive/20 bg-destructive/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                <Siren className="h-5 w-5" />
                Emergency Services
              </CardTitle>
              <CardDescription>
                Call your local emergency number for immediate help with life-threatening situations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {emergencyNumbers.map((item) => (
                  <a
                    key={item.number}
                    href={`tel:${item.number}`}
                    className="flex flex-col p-3 rounded-lg bg-background border border-border hover:border-destructive/50 transition-colors"
                  >
                    <span className="text-lg font-bold text-destructive">{item.number}</span>
                    <span className="text-xs font-medium text-foreground">{item.region}</span>
                    <span className="text-xs text-muted-foreground">{item.description}</span>
                  </a>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                Tap a number to call. If you're unsure which to use, try 112 (works in many countries).
              </p>
            </CardContent>
          </Card>

          {/* Grounding Tips */}
          <Card className="mb-8 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Grounding Techniques</CardTitle>
              <CardDescription>
                Try these simple techniques to help calm your nervous system right now.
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
            </CardContent>
          </Card>

          {/* Local Resources */}
          {userCountry && localResources.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Resources in {userCountry}
              </h2>
              <div className="space-y-3">
                {localResources.map((resource) => (
                  <Card key={resource.id} className="border-success/30 bg-success/5">
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-foreground">{resource.title}</h3>
                      {resource.description && (
                        <p className="text-sm text-muted-foreground mt-1">{resource.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {resource.phone && (
                          <a href={`tel:${resource.phone.replace(/\D/g, '')}`}>
                            <Button variant="success" size="sm">
                              <Phone className="h-4 w-4" />
                              {resource.phone}
                            </Button>
                          </a>
                        )}
                        {resource.url && (
                          <a href={resource.url} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm">
                              <ExternalLink className="h-4 w-4" />
                              Visit Website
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
            <div className="mb-8 p-5 bg-accent/50 border border-accent rounded-lg">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="h-5 w-5 text-accent-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground mb-2">
                    Emergency services vary by country.
                  </p>
                  <p className="text-sm text-accent-foreground">
                    If you are in immediate danger, contact your local emergency number. 
                    We don't have specific crisis resources for {userCountry} listed yet.
                  </p>
                </div>
              </div>
              
              <div className="space-y-3 mt-4 pt-4 border-t border-border/50">
                <p className="text-sm font-medium text-foreground">How to find local help:</p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    Search "[your country] crisis hotline" or "mental health helpline"
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    Contact local hospitals or health services for emergency mental health support
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    In many countries, general emergency services (like 911, 999, or 112) can help
                  </li>
                </ul>
                
                <a 
                  href="https://findahelpline.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block mt-2"
                >
                  <Button variant="soft" size="sm">
                    <Search className="h-4 w-4" />
                    Find a Helpline (findahelpline.com)
                  </Button>
                </a>
              </div>
            </div>
          )}

          {/* Global Resources */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              Global Resources
            </h2>
            <div className="space-y-3">
              {globalResources.map((resource) => (
                <Card key={resource.id}>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground">{resource.title}</h3>
                    {resource.description && (
                      <p className="text-sm text-muted-foreground mt-1">{resource.description}</p>
                    )}
                    {resource.url && (
                      <a href={resource.url} target="_blank" rel="noopener noreferrer" className="inline-block mt-3">
                        <Button variant="soft" size="sm">
                          <ExternalLink className="h-4 w-4" />
                          Visit Website
                        </Button>
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Other Countries */}
          {otherResources.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Resources by Country
              </h2>
              <div className="space-y-3">
                {Object.entries(
                  otherResources.reduce((acc, r) => {
                    const country = r.country || 'Other';
                    if (!acc[country]) acc[country] = [];
                    acc[country].push(r);
                    return acc;
                  }, {} as Record<string, Resource[]>)
                ).map(([country, countryResources]) => (
                  <Card key={country}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{country}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {countryResources.map((resource) => (
                        <div key={resource.id} className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{resource.title}</span>
                          {resource.phone && (
                            <Badge variant="outline">{resource.phone}</Badge>
                          )}
                          {resource.url && (
                            <a href={resource.url} target="_blank" rel="noopener noreferrer">
                              <Button variant="ghost" size="sm" className="h-6 px-2">
                                <ExternalLink className="h-3 w-3" />
                              </Button>
                            </a>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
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
