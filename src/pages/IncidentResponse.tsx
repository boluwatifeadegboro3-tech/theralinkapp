import { Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';

const LAST_REVIEWED = 'May 12, 2026';

export default function IncidentResponse() {
  usePageMeta({
    title: 'Incident Response Policy',
    description: 'How Theralink detects, responds to, and notifies users about security or data incidents, in line with UK GDPR 72-hour notification duty.',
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
                <AlertTriangle className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">Incident Response Policy</h1>
              </div>
              <p className="text-sm text-muted-foreground">Last reviewed: {LAST_REVIEWED}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Purpose</h2>
              <p className="text-muted-foreground leading-relaxed">
                This policy describes how Theralink detects, contains, investigates, and notifies
                stakeholders about security or personal-data incidents. It exists so therapists and
                clients know exactly what to expect if something goes wrong.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. What counts as an incident</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Unauthorised access, disclosure, alteration, or loss of personal data.</li>
                <li>Compromise of authentication systems or therapist accounts.</li>
                <li>Service-affecting outages of more than 30 minutes.</li>
                <li>Discovery of a software vulnerability that could lead to any of the above.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. Detection</h2>
              <p className="text-muted-foreground leading-relaxed">
                Incidents are detected through:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Automated platform monitoring and error tracking.</li>
                <li>Periodic security scans and database linting.</li>
                <li>Audit-log review for sensitive operations (therapist data access, account
                  deletion, role changes).</li>
                <li>Reports from users or external researchers via{' '}
                  <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">info@theralinkapp.me</a>
                  {' '}or{' '}
                  <Link to="/security/responsible-disclosure" className="text-primary hover:underline">our responsible disclosure page</Link>.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Response timeline</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong className="text-foreground">Within 1 hour of detection:</strong> Triage
                  the report, classify severity, and begin containment.</li>
                <li><strong className="text-foreground">Within 24 hours:</strong> Identify scope,
                  affected users, and root cause.</li>
                <li><strong className="text-foreground">Within 72 hours of becoming aware of a
                  qualifying personal data breach:</strong> Notify the UK Information
                  Commissioner's Office (ICO) where required under UK GDPR Article 33.</li>
                <li><strong className="text-foreground">Without undue delay:</strong> Notify
                  affected users directly (email and in-app) where the incident is likely to
                  result in a high risk to their rights and freedoms (Article 34).</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Containment &amp; recovery</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Revoke compromised credentials and rotate any affected keys or tokens.</li>
                <li>Patch the underlying vulnerability and verify with a re-test.</li>
                <li>Restore service from clean backups if data integrity is in question. Daily
                  backups are retained with point-in-time recovery on managed infrastructure.</li>
                <li>Preserve evidence for post-incident review.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Communication</h2>
              <p className="text-muted-foreground leading-relaxed">
                User-facing communications will state, in plain language: what happened, what data
                was involved, what we have done, what we are asking the user to do, and how to
                contact us with questions. We will not minimise. We will not delay disclosure to
                manage reputation.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Post-incident review</h2>
              <p className="text-muted-foreground leading-relaxed">
                Within 14 days of resolution we conduct a blameless review and update controls,
                code, monitoring, or this policy to prevent recurrence. A redacted summary is
                added to our internal incident register.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                Security or privacy concerns:{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>
                . Responsible disclosure details at{' '}
                <Link to="/security/responsible-disclosure" className="text-primary hover:underline">
                  our responsible disclosure page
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
