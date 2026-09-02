import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';

const LAST_REVIEWED = 'September 1, 2026';

export default function ResponsibleDisclosure() {
  usePageMeta({
    title: 'Responsible Disclosure',
    description: 'How to report a security vulnerability in Theralink, what to expect, and our safe-harbour testing rules.',
    noIndex: true,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/trust">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Trust &amp; Security
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">Responsible Disclosure</h1>
              </div>
              <p className="text-sm text-muted-foreground">Last reviewed: {LAST_REVIEWED}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">How to report</h2>
              <p className="text-muted-foreground leading-relaxed">
                Email{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>{' '}
                with the details of any security vulnerability you find. Include the affected URL or
                endpoint, the steps to reproduce, and the impact you believe it has. Screenshots or a
                short recording help.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">What to expect</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>We acknowledge every report within 72 hours.</li>
                <li>We investigate in good faith and keep you updated while we work on a fix.</li>
                <li>We will credit you publicly if you would like us to, once the issue is resolved.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">Testing rules</h2>
              <p className="text-muted-foreground leading-relaxed">
                Theralink holds sensitive mental-health data, so please do not run tests that could
                degrade the service for real users. That means no automated scanning of
                authenticated endpoints, no denial-of-service testing, no social engineering of
                staff or therapists, and no access to, modification of, or retention of another
                person's data. Use your own test account wherever possible.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">Machine-readable policy</h2>
              <p className="text-muted-foreground leading-relaxed">
                The same contact details are published at{' '}
                <a className="text-primary hover:underline" href="/.well-known/security.txt" target="_blank" rel="noopener noreferrer">
                  /.well-known/security.txt
                </a>
                . Our full incident handling process is in the{' '}
                <Link to="/security/incident-response" className="text-primary hover:underline">
                  Incident Response Policy
                </Link>
                .
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
