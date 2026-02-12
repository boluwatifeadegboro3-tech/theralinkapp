import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

const LAST_UPDATED = 'February 12, 2026';

export default function PrivacyPolicy() {
  usePageMeta({
    title: 'Privacy Policy',
    description: 'Learn how THERALINK collects, uses, and protects your personal data. Your privacy and safety are our priority.',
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
              <p className="text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
            </div>

            {/* 1. Introduction */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">
                THERALINK is a guided self-help and peer-support platform designed for emotional regulation, 
                stress management, and personal growth. <strong>THERALINK is not therapy, medical care, 
                diagnosis, or treatment.</strong> This Privacy Policy explains how we collect, use, store, 
                and protect your information when you use our platform.
              </p>
            </section>

            {/* 2. Information We Collect */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. Information We Collect</h2>
              <p className="text-muted-foreground leading-relaxed">We collect the following types of information:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Account Information:</strong> Email address, nickname, country, and timezone.</li>
                <li><strong>Check-In Data:</strong> Mood ratings, stress levels, feeling tags, and reflection text you submit during daily check-ins.</li>
                <li><strong>Module Progress:</strong> Which guided modules you have completed and any feedback you provide.</li>
                <li><strong>Circle Memberships:</strong> Which peer support circles you join and your participation status.</li>
                <li><strong>Clinical Assessments:</strong> Scores and responses from optional self-assessment tools (e.g., PHQ-9, GAD-7).</li>
                <li><strong>Push Notification Subscriptions:</strong> Technical endpoint data required to deliver push notifications to your device.</li>
                <li><strong>Journal Entries:</strong> Any personal reflections you write in the journal feature.</li>
                <li><strong>Usage Data:</strong> Anonymous analytics events such as page visits and feature usage to help us improve the platform.</li>
              </ul>
            </section>

            {/* 3. How We Use Your Information */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. How We Use Your Information</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Personalization:</strong> Tailoring your experience based on your goals, energy level, and progress.</li>
                <li><strong>Notifications:</strong> Sending wellness nudges, daily quotes, and assessment reminders (all configurable in your settings).</li>
                <li><strong>Analytics:</strong> Understanding how features are used to improve the platform. Analytics data is aggregated and anonymized.</li>
                <li><strong>Safety &amp; Moderation:</strong> Detecting potential crisis situations and enforcing community guidelines in peer support circles.</li>
                <li><strong>AI Support:</strong> Powering the AI chat companion with context from your recent check-ins to provide more relevant guidance.</li>
              </ul>
            </section>

            {/* 4. Data Storage and Security */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Data Storage and Security</h2>
              <p className="text-muted-foreground leading-relaxed">
                Your data is protected with industry-standard security measures:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Encryption in Transit:</strong> All data transmitted between your device and our servers is encrypted using TLS (HTTPS).</li>
                <li><strong>Encryption at Rest:</strong> All stored data is encrypted using AES-256 encryption.</li>
                <li><strong>Row Level Security (RLS):</strong> Database-level policies ensure you can only access your own data. No user can view another user's check-ins, assessments, or private information.</li>
                <li><strong>Hardened Views:</strong> Sensitive fields like email addresses are masked in internal queries through security-barrier views, limiting exposure even to platform administrators.</li>
                <li><strong>Audit Logging:</strong> Access to sensitive data is logged for accountability and compliance.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                Our infrastructure is SOC 2 Type II compliant and meets HIPAA and GDPR standards.
              </p>
            </section>

            {/* 5. Data Sharing */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Data Sharing</h2>
              <p className="text-muted-foreground leading-relaxed">
                <strong>We do not sell your personal data.</strong> We do not share your data with third-party 
                advertisers or data brokers. Your information may only be disclosed in the following limited circumstances:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Safety Escalation:</strong> If we detect an imminent risk of harm, we may share relevant information with emergency services or crisis resources.</li>
                <li><strong>Legal Compliance:</strong> When required by law, subpoena, or legal process.</li>
                <li><strong>Therapist Connections:</strong> If you voluntarily connect with a therapist through our marketplace, limited profile information is shared to facilitate the professional relationship.</li>
              </ul>
            </section>

            {/* 6. Your Rights */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Your Rights</h2>
              <p className="text-muted-foreground leading-relaxed">You have full control over your data:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Export Your Data:</strong> Download all your data as a CSV file from Settings &gt; Privacy &amp; Data.</li>
                <li><strong>Delete Check-In History:</strong> Permanently erase your mood check-in records from Settings &gt; Privacy &amp; Data.</li>
                <li><strong>Delete Your Account:</strong> Request complete account deletion by contacting support. This removes all your personal data from our systems.</li>
                <li><strong>Manage Notifications:</strong> Enable or disable any notification type from Settings &gt; Notifications.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                Some safety-related data (e.g., moderation logs) may be retained in compliance with platform policies 
                to protect the community.
              </p>
            </section>

            {/* 7. Push Notifications */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Push Notifications</h2>
              <p className="text-muted-foreground leading-relaxed">
                With your permission, we send the following types of push notifications:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Wellness Nudges:</strong> Morning stabilization, midday reset, and night spiral intercept reminders to encourage healthy emotional regulation habits.</li>
                <li><strong>Daily Inspirational Quotes:</strong> Optional motivational messages delivered once per day.</li>
                <li><strong>Assessment Reminders:</strong> Periodic prompts to complete self-assessment check-ups.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                All notification types can be individually enabled or disabled in your profile settings. You can also 
                revoke push notification permission entirely through your browser or device settings.
              </p>
            </section>

            {/* 8. Cookies and Local Storage */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Cookies and Local Storage</h2>
              <p className="text-muted-foreground leading-relaxed">
                THERALINK uses minimal browser storage:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>Authentication Tokens:</strong> Stored securely to keep you signed in between sessions.</li>
                <li><strong>Service Worker:</strong> Caches app assets for offline access and handles push notification delivery.</li>
                <li><strong>Theme Preferences:</strong> Your light/dark mode preference is stored locally.</li>
                <li><strong>Language Preference:</strong> Your selected language is stored locally for a consistent experience.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                We do not use third-party tracking cookies or advertising pixels.
              </p>
            </section>

            {/* 9. Children's Privacy */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">9. Children's Privacy</h2>
              <p className="text-muted-foreground leading-relaxed">
                THERALINK is designed for adults (18 years and older). We do not knowingly collect personal 
                information from children under 18. If we become aware that a child has provided us with personal 
                data, we will take steps to delete that information promptly.
              </p>
            </section>

            {/* 10. Changes to This Policy */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">10. Changes to This Policy</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Privacy Policy from time to time. When we make significant changes, we will 
                notify you through an in-app notification and update the "Last updated" date at the top of this 
                page. Continued use of THERALINK after changes constitutes acceptance of the updated policy.
              </p>
            </section>

            {/* 11. Contact */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">11. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about this Privacy Policy or your data, please reach out through the 
                in-app support chat or email us at{' '}
                <a href="mailto:privacy@theralinkapp.me" className="text-primary hover:underline">
                  privacy@theralinkapp.me
                </a>.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
