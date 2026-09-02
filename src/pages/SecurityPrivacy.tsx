import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Lock, Server, Eye, Database, AlertTriangle, FileCheck, Users, KeyRound } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';

const LAST_REVIEWED = 'May 12, 2026';
const ICO_NUMBER = import.meta.env.VITE_ICO_REGISTRATION_NUMBER as string | undefined;

const SUBPROCESSORS = [
  { name: 'Lovable Cloud (Supabase)', purpose: 'Database, authentication, file storage, edge functions', region: 'EU / UK' },
  { name: 'Resend', purpose: 'Transactional and authentication email delivery', region: 'EU / US (SCCs in place)' },
  { name: 'Stripe', purpose: 'Therapist subscription billing (no client data)', region: 'EU / US (SCCs in place)' },
  { name: 'Lovable AI Gateway (Google Gemini)', purpose: 'AI companion responses. No training on user data.', region: 'EU / US (SCCs in place)' },
];

const Section = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="space-y-3">
    <div className="flex items-center gap-2 text-foreground">
      <Icon className="h-5 w-5 text-primary" />
      <h2 className="text-xl font-semibold">{title}</h2>
    </div>
    <div className="text-muted-foreground leading-relaxed space-y-2 pl-7">{children}</div>
  </section>
);

export default function SecurityPrivacy() {
  usePageMeta({
    title: 'Security & Privacy',
    description: 'How Theralink stores, encrypts and protects mental health information, who can access it, and how AI is used responsibly.',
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
              Back to Trust Centre
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">Security &amp; Privacy</h1>
              </div>
              <p className="text-sm text-muted-foreground">Last reviewed: {LAST_REVIEWED}</p>
              <p className="text-muted-foreground leading-relaxed">
                Mental health information deserves the highest level of protection. Theralink is
                designed with security and privacy at its core, so the information people trust us
                with stays private, controlled and safe. This page is maintained by the Theralink
                team and describes the controls we operate today.
              </p>
            </div>

            <Section icon={Database} title="How your data is stored">
              <p>
                Client information is stored on managed cloud infrastructure (Supabase, via Lovable
                Cloud), protected by encryption in transit, encryption at rest, secure
                authentication, database-level access rules and industry standard operational
                practices.
              </p>
            </Section>

            <Section icon={Eye} title="Your information">
              <ul className="list-disc pl-5 space-y-1.5">
                <li>We never sell personal information.</li>
                <li>Your information is used only to provide the Theralink service.</li>
                <li>Only authorised users can access their own information.</li>
                <li>You remain in control of your personal data, including deletion.</li>
              </ul>
            </Section>

            <Section icon={Shield} title="AI and your data">
              <p>
                AI assists with personalised reflections, wellbeing exercises, administrative help
                and therapist productivity. AI never diagnoses mental illness, replaces a therapist,
                makes clinical decisions, prescribes treatment, or operates without human oversight.
                Clinical judgement always remains with the therapist.
              </p>
              <p>
                Read the full <Link to="/ai-transparency" className="text-primary hover:underline">AI Transparency</Link> page.
              </p>
            </Section>


            <Section icon={Lock} title="Encryption">
              <p>
                <strong className="text-foreground">In transit:</strong> All traffic is served over
                HTTPS with HSTS enabled. There are no plaintext endpoints.
              </p>
              <p>
                <strong className="text-foreground">At rest:</strong> Data is encrypted with AES-256
                on managed infrastructure. Backups inherit the same encryption.
              </p>
              <p>
                <strong className="text-foreground">A note on end-to-end encryption:</strong> We do
                not use true end-to-end encryption, because doing so would prevent your therapist
                from reading what you choose to share with them, and would break the AI features
                that help you regulate between sessions. Instead, we keep platform-readable data
                under strict access control (see below).
              </p>
            </Section>

            <Section icon={KeyRound} title="Access control">
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Row-Level Security is enforced on every table that holds user data, at the
                  database level. A therapist literally cannot query another therapist's clients,
                  even if there were a bug in our application code.</li>
                <li>Roles live in a separate table from user profiles to prevent the most common
                  privilege-escalation patterns.</li>
                <li>Sensitive therapist actions (viewing a client's check ins, opening a before your session
                  digest) write an entry to an audit log.</li>
                <li>Edge functions validate session tokens explicitly. No implicit trust of any
                  user-supplied identifier.</li>
                <li>Therapist credentials and uploaded documents live in private storage buckets
                  with explicit upload policies tied to the verification chain.</li>
              </ul>
            </Section>

            <Section icon={Shield} title="Account security">
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong className="text-foreground">Leaked-password protection:</strong> New
                  passwords are checked against the Have I Been Pwned database. Reused or breached
                  passwords are rejected at signup and on password change.</li>
                <li><strong className="text-foreground">Two-step verification (TOTP):</strong>
                  Available to therapists from the Profile page. Strongly recommended for any
                  account that holds client data.</li>
                <li><strong className="text-foreground">No anonymous signups.</strong> Email and
                  password, or Google sign-in.</li>
                <li><strong className="text-foreground">Session control:</strong> You can sign out
                  of other devices at any time from your account settings.</li>
                <li><strong className="text-foreground">New-device sign-in alerts:</strong> Every
                  new browser or device that signs in to your account triggers an email so you can
                  catch unauthorised access immediately.</li>
                <li><strong className="text-foreground">Per-entry sharing:</strong> Reflections,
                  journal entries and check ins are private by default. Clients explicitly opt in
                  to share specific entries with their therapist. there is no all-or-nothing
                  switch.</li>
                <li><strong className="text-foreground">Inactive-account retention:</strong>
                  Accounts that are inactive for 24 months are soft-deleted, with a 30-day grace
                  period before permanent removal. Clients are emailed before either step.</li>
              </ul>
            </Section>

            <Section icon={Server} title="Data residency">
              <p>
                Theralink is available internationally. Our infrastructure provider hosts the primary
                database and file storage in the European Union / United Kingdom, and support may be
                provided from other locations. Where a sub-processor processes data outside that
                region, we rely on Standard Contractual Clauses. If you need written confirmation of
                the current hosting region for a specific deployment, contact us and we will provide it.
              </p>
            </Section>

            <Section icon={Eye} title="What we never do">
              <ul className="list-disc pl-5 space-y-1.5">
                <li>We do not sell or rent any personal data.</li>
                <li>We do not use mental-health content (reflections, journals, chat) to train AI
                  models. Conversations sent to the AI companion are not retained by the model
                  provider for training.</li>
                <li>We do not share data with advertisers or analytics vendors that build user
                  profiles.</li>
              </ul>
            </Section>

            <Section icon={Users} title="Your rights">
              <p>Wherever you live, you can ask us to (these rights are guaranteed under UK/EU GDPR and we
                apply them to all users):</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Access a copy of your data.</li>
                <li>Correct anything that is wrong.</li>
                <li>Delete your account. this cascades to remove your check ins, reflections,
                  messages, assignments and audit history across the platform.</li>
                <li>Restrict or object to processing.</li>
                <li>Port your data to another service.</li>
              </ul>
              <p>
                Contact <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">info@theralinkapp.me</a>.
                We respond within one month.
              </p>
            </Section>

            <Section icon={Database} title="Sub-processors">
              <p>
                These are the only third parties that ever touch user data, and only for the narrow
                purposes listed below.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-card-border">
                      <th className="text-left py-2 pr-3 font-medium text-foreground">Provider</th>
                      <th className="text-left py-2 pr-3 font-medium text-foreground">Purpose</th>
                      <th className="text-left py-2 font-medium text-foreground">Region</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SUBPROCESSORS.map((s) => (
                      <tr key={s.name} className="border-b border-card-border/50 last:border-0">
                        <td className="py-2 pr-3 font-medium text-foreground">{s.name}</td>
                        <td className="py-2 pr-3">{s.purpose}</td>
                        <td className="py-2">{s.region}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            <Section icon={AlertTriangle} title="If something goes wrong">
              <p>
                We follow a documented incident response process. In the event of a personal data
                breach affecting users, we will notify the relevant supervisory authority (the UK ICO for our UK registration, and any other applicable regulator) within 72 hours where required
                and inform affected users directly.
              </p>
              <p>
                Read the full{' '}
                <Link to="/security/incident-response" className="text-primary hover:underline">
                  incident response policy
                </Link>
                . To report a vulnerability, see{' '}
                <Link to="/security/responsible-disclosure" className="text-primary hover:underline">
                  our responsible disclosure page
                </Link>
                .
              </p>
            </Section>

            <Section icon={FileCheck} title="Compliance &amp; documentation">
              <ul className="list-disc pl-5 space-y-1.5">
                <li><Link to="/privacy-policy" className="text-primary hover:underline">Privacy Policy</Link></li>
                <li><Link to="/dpa" className="text-primary hover:underline">Data Processing Agreement</Link></li>
                <li><Link to="/dpia" className="text-primary hover:underline">Data Protection Impact Assessment (DPIA)</Link></li>
                <li><Link to="/safeguarding" className="text-primary hover:underline">Safeguarding Policy</Link></li>
                <li><Link to="/acceptable-use" className="text-primary hover:underline">Acceptable Use Policy</Link></li>
                <li><Link to="/terms" className="text-primary hover:underline">Terms of Use</Link></li>
              </ul>
              {ICO_NUMBER && (
                <p className="text-sm">
                  UK ICO data controller registration: <strong className="text-foreground">{ICO_NUMBER}</strong>
                </p>
              )}
              <p className="text-sm">
                Data Protection contact:{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>
              </p>
            </Section>

            <Section icon={Shield} title="Honest limitations">
              <p>
                We do not currently hold SOC 2 or ISO 27001 certification, and we have not yet
                commissioned an independent penetration test. We rely on our managed infrastructure
                provider's compliance posture and the security controls described on this page. As
                we grow, we will add those external attestations and publish them here.
              </p>
            </Section>

            <Section icon={Users} title="Need help?">
              <p>
                Questions about privacy or security? Contact us at{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>
                . You can also read the{' '}
                <Link to="/security-faq" className="text-primary hover:underline">Security FAQ</Link>.
              </p>
            </Section>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
