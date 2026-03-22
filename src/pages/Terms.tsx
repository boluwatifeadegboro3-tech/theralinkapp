import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Shield, AlertTriangle, Lock, FileText, Users, Scale } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';

const sections = [
  {
    icon: FileText,
    title: '1. Platform Scope',
    content: `Theralink is a digital wellbeing support tool designed to assist individuals with emotional regulation, reflection, and guided self-help exercises between therapy sessions. Theralink is NOT a therapy service, clinical treatment, medical service, or crisis intervention platform.

By using Theralink you acknowledge that:
• The platform supplements but does not replace professional therapy, counselling, or psychiatric care.
• Theralink is intended for individuals with mild to moderate emotional or psychological difficulties.
• If you are experiencing severe or complex mental health issues, you should seek qualified professional support.`,
  },
  {
    icon: AlertTriangle,
    title: '2. Clinical Responsibility & Crisis Disclaimer',
    content: `Theralink does not hold clinical responsibility for any user. The platform does not provide diagnosis, prescriptions, or clinical assessments.

In a mental health emergency or crisis situation:
• Call emergency services (e.g., 999 in the UK, 911 in the US).
• Contact a crisis line such as Samaritans (116 123 – UK) or a local equivalent.
• Visit your nearest A&E / emergency department.

If you disclose suicidal thoughts, self-harm, or imminent risk to yourself or others, Theralink will direct you to crisis resources. This is a safety feature, not clinical intervention. Theralink cannot contact emergency services on your behalf.

Therapists on the platform are independent professionals. Theralink does not employ therapists and accepts no liability for the advice, conduct, or professional decisions of any therapist using the platform.`,
  },
  {
    icon: Lock,
    title: '3. Data Protection & Confidentiality',
    content: `Your privacy and confidentiality are taken seriously. Mental health data is classified as Special Category data under UK GDPR.

How we protect your data:
• All data is encrypted at rest (AES-256) and in transit (TLS 1.3).
• Strict Row-Level Security (RLS) ensures only you and your connected therapist can access your data.
• We do not sell, rent, or share your personal data with third parties for marketing.
• Audit logs record all access to sensitive data for accountability.

Data retention: You may request deletion of your account and data at any time via Profile Settings. Certain anonymised analytical data may be retained for platform improvement.

For full details, see our Privacy Policy at theralinkapp.lovable.app/privacy-policy.`,
  },
  {
    icon: Users,
    title: '4. User Responsibilities',
    content: `By using Theralink you agree to:
• Use the platform only for personal mental health support and not for any unlawful purpose.
• Provide accurate information during onboarding and account setup.
• Not share your login credentials with others.
• Not attempt to access other users' data.
• Seek emergency professional support if your safety is at risk.
• Treat other community members with respect in Peer Circles.
• Not use the platform to harass, threaten, or harm others.

Violation of these terms may result in account suspension or termination.`,
  },
  {
    icon: Shield,
    title: '5. Mental Health Data Sensitivity',
    content: `You understand and consent that:
• The information you share on Theralink (check-ins, journal entries, chat conversations, assessments) is sensitive mental health data.
• This data is processed to provide personalised support features.
• Your connected therapist (if any) can access data you share with them as part of your therapeutic relationship.
• AI-generated insights are not clinical assessments and should not be relied upon as such.
• Theralink uses privacy-preserving AI models. Your conversations with Thera (the AI companion) are used to provide in-session responses only.`,
  },
  {
    icon: Scale,
    title: '6. Limitation of Liability',
    content: `To the maximum extent permitted by law:
• Theralink provides the platform "as is" without warranties of any kind.
• Theralink is not liable for any emotional distress, harm, or adverse outcomes arising from use of the platform.
• Theralink is not responsible for the conduct or advice of independent therapists on the platform.
• Theralink's total liability to you for any claims shall not exceed the amount you paid for the service in the preceding 12 months.

These limitations do not apply where prohibited by applicable law (e.g., in cases of gross negligence or fraud).`,
  },
];

export default function Terms() {
  return (
    <div className="min-h-screen bg-background pb-28 md:pb-8">
      {/* Header */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-bold text-foreground">THERALINK</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium text-foreground">Terms of Service</span>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-10">
        {/* Title */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-foreground mb-3">Terms of Service</h1>
          <p className="text-muted-foreground text-sm">
            Last updated: 22 March 2026 · Effective immediately upon account creation.
          </p>
          <div className="mt-4 p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-sm text-destructive font-medium">
            ⚠️ Theralink is a support tool, NOT a crisis service or clinical treatment. 
            If you are in immediate danger, call emergency services now.
          </div>
        </div>

        {/* Intro */}
        <p className="text-muted-foreground mb-8 leading-relaxed">
          These Terms of Service ("Terms") govern your use of the Theralink platform operated by Theralink Ltd ("we", "us", "our"). 
          By creating an account or using our services, you agree to be bound by these Terms. 
          Please read them carefully.
        </p>

        {/* Sections */}
        <div className="space-y-8">
          {sections.map((section) => (
            <div key={section.title} className="border border-border rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <section.icon className="h-4.5 w-4.5 text-primary" />
                </div>
                <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="mt-10 p-6 bg-muted/50 rounded-xl border border-border">
          <h2 className="font-semibold text-foreground mb-2">Questions about these Terms?</h2>
          <p className="text-sm text-muted-foreground">
            Contact us at{' '}
            <a href="mailto:legal@theralinkapp.com" className="text-primary hover:underline">
              legal@theralinkapp.com
            </a>
            . For data requests, use{' '}
            <a href="mailto:privacy@theralinkapp.com" className="text-primary hover:underline">
              privacy@theralinkapp.com
            </a>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link to="/privacy-policy" className="text-primary hover:underline">Privacy Policy</Link>
            <span className="text-muted-foreground">·</span>
            <Link to="/get-help" className="text-primary hover:underline">Crisis Resources</Link>
            <span className="text-muted-foreground">·</span>
            <Link to="/dashboard" className="text-primary hover:underline">Back to App</Link>
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
