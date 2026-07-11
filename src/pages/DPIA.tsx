import { Link } from 'react-router-dom';
import { ArrowLeft, FileCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';

const LAST_REVIEWED = 'May 12, 2026';

export default function DPIA() {
  usePageMeta({
    title: 'Data Protection Impact Assessment',
    description: 'Theralink DPIA. data inventory, lawful basis, risks, and mitigations for processing mental-health support data under UK GDPR.',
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
                <FileCheck className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">Data Protection Impact Assessment</h1>
              </div>
              <p className="text-sm text-muted-foreground">Last reviewed: {LAST_REVIEWED}</p>
              <p className="text-muted-foreground leading-relaxed">
                Because Theralink processes information related to mental-health support, we
                maintain a Data Protection Impact Assessment in line with UK GDPR Article 35
                guidance from the ICO. This page is a public-facing summary; the full internal
                document is reviewed at least annually.
              </p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Scope of processing</h2>
              <p className="text-muted-foreground leading-relaxed">
                Theralink is a structured self-regulation and between sessions support platform
                used by clients alongside, and with the consent of, their therapist. It is not a
                medical service. Clinical responsibility remains with the licensed therapist.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. Data inventory</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-card-border">
                      <th className="text-left py-2 pr-3 font-medium text-foreground">Data category</th>
                      <th className="text-left py-2 pr-3 font-medium text-foreground">Purpose</th>
                      <th className="text-left py-2 font-medium text-foreground">Retention</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b border-card-border/50"><td className="py-2 pr-3">Account (email, nickname)</td><td className="py-2 pr-3">Authentication</td><td className="py-2">Until account deletion</td></tr>
                    <tr className="border-b border-card-border/50"><td className="py-2 pr-3">Mood / stress check ins</td><td className="py-2 pr-3">Self-regulation tracking</td><td className="py-2">Until account deletion</td></tr>
                    <tr className="border-b border-card-border/50"><td className="py-2 pr-3">Reflections, journals</td><td className="py-2 pr-3">User-owned content</td><td className="py-2">Until account deletion</td></tr>
                    <tr className="border-b border-card-border/50"><td className="py-2 pr-3">Therapist–client messages</td><td className="py-2 pr-3">Between-session communication</td><td className="py-2">Until either party deletes</td></tr>
                    <tr className="border-b border-card-border/50"><td className="py-2 pr-3">Clinical assessments (PHQ-9, GAD-7, WHO-5)</td><td className="py-2 pr-3">Outcome tracking with consent</td><td className="py-2">Until account deletion</td></tr>
                    <tr className="border-b border-card-border/50"><td className="py-2 pr-3">Audit logs of therapist access</td><td className="py-2 pr-3">Accountability</td><td className="py-2">24 months</td></tr>
                    <tr><td className="py-2 pr-3">Billing (therapists only)</td><td className="py-2 pr-3">Subscription management</td><td className="py-2">As required by tax law</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. Lawful basis</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong className="text-foreground">Consent (Art. 6(1)(a) and Art. 9(2)(a)):</strong>
                  For account creation, mental-health-related content, and sharing data with a
                  therapist.</li>
                <li><strong className="text-foreground">Contract (Art. 6(1)(b)):</strong> To
                  provide the service the user signed up for.</li>
                <li><strong className="text-foreground">Legitimate interest (Art. 6(1)(f)):</strong>
                  Platform security, abuse prevention, and audit logging.</li>
                <li><strong className="text-foreground">Legal obligation (Art. 6(1)(c)):</strong>
                  Responding to lawful requests and breach notifications.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Risk register &amp; mitigations</h2>
              <div className="space-y-4">
                {[
                  {
                    risk: 'Unauthorised access to a client account or content',
                    likelihood: 'Low',
                    impact: 'High',
                    mitigations: [
                      'Row-Level Security on every user-data table',
                      'Leaked-password protection (HIBP) enforced',
                      'Two-step verification available for therapist accounts',
                      'No anonymous sign-ups; explicit session-token validation',
                    ],
                  },
                  {
                    risk: '\'Therapist viewing the wrong client\'s data',
                    likelihood: 'Very low',
                    impact: 'High',
                    mitigations: [
                      'Therapist access mediated by the `therapist_clients` relationship table',
                      'Server-side `SECURITY DEFINER` functions enforce access checks',
                      'Every sensitive read writes to an immutable audit log',
                    ],
                  },
                  {
                    risk: 'Provider data breach',
                    likelihood: 'Low',
                    impact: 'High',
                    mitigations: [
                      'Limited, vetted sub-processor list with SCCs where applicable',
                      'AES-256 at rest, TLS 1.3 in transit',
                      'Documented incident response with 72-hour ICO notification',
                    ],
                  },
                  {
                    risk: 'AI processing of sensitive content',
                    likelihood: 'Medium',
                    impact: 'Medium',
                    mitigations: [
                      'No training on user data',
                      'Requests routed via Lovable AI Gateway under SCCs',
                      'AI features are opt-in and described in plain language',
                    ],
                  },
                  {
                    risk: 'Misuse of platform for crisis support',
                    likelihood: 'Medium',
                    impact: 'High',
                    mitigations: [
                      'Persistent disclaimer that Theralink is not a crisis service',
                      'Keyword detection routes users to local emergency resources at /get-help',
                      'Mandatory safety-consent gate during onboarding',
                    ],
                  },
                ].map((r) => (
                  <div key={r.risk} className="rounded-md border border-card-border p-4">
                    <div className="font-medium text-foreground mb-1">{r.risk}</div>
                    <div className="text-xs text-muted-foreground mb-2">
                      Likelihood: {r.likelihood} · Impact: {r.impact}
                    </div>
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                      {r.mitigations.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Residual risk</h2>
              <p className="text-muted-foreground leading-relaxed">
                After the mitigations above, residual risk is assessed as <strong className="text-foreground">low</strong>.
                The largest remaining gap is the absence of an independent penetration test
                report; addressing this is on our security roadmap.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Review</h2>
              <p className="text-muted-foreground leading-relaxed">
                This DPIA is reviewed at least annually, and whenever a material change is made to
                processing (e.g. a new sub-processor, a new data category, a new feature that
                changes the lawful basis).
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                Data Protection contact:{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
