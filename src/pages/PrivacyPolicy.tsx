import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

const EFFECTIVE_DATE = 'February 12, 2026';
const LAST_UPDATED = 'February 12, 2026';

export default function PrivacyPolicy() {
  usePageMeta({
    title: 'Privacy Policy',
    description: 'Learn how Theralink collects, uses, and protects your personal data in accordance with UK GDPR and the Data Protection Act 2018.',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            {/* Header */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">Privacy Policy</h1>
              </div>
              <p className="text-sm text-muted-foreground">Effective Date: {EFFECTIVE_DATE}</p>
              <p className="text-sm text-muted-foreground">Last Updated: {LAST_UPDATED}</p>
            </div>

            {/* Introduction */}
            <section className="space-y-3">
              <p className="text-muted-foreground leading-relaxed">
                Welcome to Theralink ("we", "our", "us").
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Theralink is a self-regulation and emotional support platform. <strong>It is not a medical or therapeutic service.</strong>
              </p>
              <p className="text-muted-foreground leading-relaxed">
                This Privacy Policy explains how we collect, use, store, and protect your personal data in accordance 
                with <strong>UK GDPR</strong> and the <strong>Data Protection Act 2018</strong>.
              </p>
            </section>

            {/* 1. Who We Are */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Who We Are</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink is operated by:</p>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>Email: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline">info@theralinkapp.me</a></li>
                <li>Location: United Kingdom</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                We are the <strong>data controller</strong> for your personal data.
              </p>
            </section>

            {/* 2. What Data We Collect */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. What Data We Collect</h2>
              <p className="text-muted-foreground leading-relaxed">We may collect and process the following data:</p>

              <h3 className="text-lg font-medium text-foreground mt-4">A. Account Information</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Name (if provided)</li>
                <li>Email address</li>
                <li>Password (encrypted)</li>
              </ul>

              <h3 className="text-lg font-medium text-foreground mt-4">B. User-Generated Content</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Reflections</li>
                <li>Emotional ratings</li>
                <li>Journals</li>
                <li>Check-in responses</li>
              </ul>

              <h3 className="text-lg font-medium text-foreground mt-4">C. Usage Data</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Session timestamps</li>
                <li>Feature usage</li>
                <li>Device/browser type</li>
                <li>IP address (for security)</li>
              </ul>

              <h3 className="text-lg font-medium text-foreground mt-4">D. Communication Data</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Messages sent to support</li>
              </ul>
            </section>

            {/* 3. How We Use Your Data */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. How We Use Your Data</h2>
              <p className="text-muted-foreground leading-relaxed">We use your data to:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Provide and maintain the Theralink platform</li>
                <li>Enable emotional regulation tools</li>
                <li>Improve user experience</li>
                <li>Monitor performance and security</li>
                <li>Respond to support requests</li>
                <li>Prevent misuse or abuse of the platform</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed font-semibold">
                We do not sell your data.
              </p>
            </section>

            {/* 4. Legal Basis for Processing */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Legal Basis for Processing (UK GDPR)</h2>
              <p className="text-muted-foreground leading-relaxed">We process your data under:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Consent</strong> – When you create an account and use the platform</li>
                <li><strong>Legitimate Interest</strong> – To improve functionality and ensure security</li>
                <li><strong>Legal Obligation</strong> – Where required by law</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                You may withdraw consent at any time by deleting your account.
              </p>
            </section>

            {/* 5. Data Storage & Security */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Data Storage &amp; Security</h2>
              <p className="text-muted-foreground leading-relaxed">
                We take reasonable technical and organisational measures to protect your data.
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>All data is transmitted using encrypted connections (HTTPS).</li>
                <li>Data is stored in secure, managed infrastructure environments.</li>
                <li>Access to administrative systems is restricted.</li>
                <li>We implement safeguards against unauthorised access.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                While we implement strong security measures, no system is 100% secure.
              </p>
            </section>

            {/* 6. Data Retention */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Data Retention</h2>
              <p className="text-muted-foreground leading-relaxed">We retain your data:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>For as long as your account remains active</li>
                <li>Until you request deletion</li>
                <li>Or as required by legal obligations</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                Inactive accounts may be deleted after a period of inactivity.
              </p>
            </section>

            {/* 7. Your Rights */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Your Rights (UK GDPR)</h2>
              <p className="text-muted-foreground leading-relaxed">You have the right to:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Access your personal data</li>
                <li>Correct inaccurate data</li>
                <li>Request deletion (Right to Erasure)</li>
                <li>Restrict processing</li>
                <li>Request data portability</li>
                <li>Object to processing</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                To exercise your rights, contact:{' '}
                <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline">
                  info@theralinkapp.me
                </a>
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We will respond within one month.
              </p>
            </section>

            {/* 8. Data Sharing */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Data Sharing</h2>
              <p className="text-muted-foreground leading-relaxed">
                <strong>We do not sell or rent your data.</strong>
              </p>
              <p className="text-muted-foreground leading-relaxed">We may share data only with:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Infrastructure hosting providers</li>
                <li>Analytics providers (if applicable)</li>
                <li>Legal authorities if required by law</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                All third parties are required to maintain data security standards.
              </p>
            </section>

            {/* 9. International Transfers */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">9. International Transfers</h2>
              <p className="text-muted-foreground leading-relaxed">
                If data is stored outside the UK, we ensure appropriate safeguards are in place, such as 
                Standard Contractual Clauses.
              </p>
            </section>

            {/* 10. Children's Privacy */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">10. Children's Privacy</h2>
              <p className="text-muted-foreground leading-relaxed">
                Theralink is not intended for users under 18 years of age. We do not knowingly collect 
                data from minors.
              </p>
            </section>

            {/* 11. Medical Disclaimer */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">11. Medical Disclaimer</h2>
              <p className="text-muted-foreground leading-relaxed">
                Theralink is <strong>not a medical service</strong> and does not provide therapy, diagnosis, or treatment.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                If you are experiencing a mental health crisis, contact emergency services or a licensed professional.
              </p>
            </section>

            {/* 12. Changes to This Policy */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">12. Changes to This Policy</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Privacy Policy periodically. Changes will be posted on this page with 
                an updated effective date.
              </p>
            </section>

            {/* 13. Contact */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">13. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about this policy or your data:
              </p>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>Email: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline">info@theralinkapp.me</a></li>
                <li>Location: United Kingdom</li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
