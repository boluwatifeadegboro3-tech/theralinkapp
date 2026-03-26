import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Shield, AlertTriangle, Lock, FileText, Users, Scale, Gavel } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';

interface SectionContent {
  intro?: string;
  paragraphs?: string[];
  bullets?: string[];
  subSections?: { heading: string; bullets: string[] }[];
}

const sections: {
  id: string;
  icon: React.ElementType;
  title: string;
  content: SectionContent;
}[] = [
  {
    id: 'platform-scope',
    icon: FileText,
    title: '1. Platform Scope',
    content: {
      intro: 'Theralink is a digital wellbeing support tool designed to assist individuals with emotional regulation, reflection, and guided self-help exercises between therapy sessions. Theralink is NOT a therapy service, clinical treatment, medical service, or crisis intervention platform.',
      paragraphs: ['By using Theralink you acknowledge that:'],
      bullets: [
        'The platform supplements but does not replace professional therapy, counselling, or psychiatric care.',
        'Theralink is intended for individuals with mild to moderate emotional or psychological difficulties.',
        'If you are experiencing severe or complex mental health issues, you should seek qualified professional support.',
      ],
    },
  },
  {
    id: 'clinical-responsibility',
    icon: AlertTriangle,
    title: '2. Clinical Responsibility & Crisis Disclaimer',
    content: {
      intro: 'Theralink does not hold clinical responsibility for any user. The platform does not provide diagnosis, prescriptions, or clinical assessments.',
      subSections: [
        {
          heading: 'In a mental health emergency or crisis situation:',
          bullets: [
            'Call emergency services (e.g., 999 in the UK, 911 in the US).',
            'Contact a crisis line such as Samaritans (116 123 – UK) or a local equivalent.',
            'Visit your nearest A&E / emergency department.',
          ],
        },
        {
          heading: 'Important limitations:',
          bullets: [
            'If you disclose suicidal thoughts, self-harm, or imminent risk to yourself or others, Theralink will direct you to crisis resources. This is a safety feature, not clinical intervention.',
            'Theralink cannot contact emergency services on your behalf.',
            'Therapists on the platform are independent professionals. Theralink does not employ therapists and accepts no liability for the advice, conduct, or professional decisions of any therapist using the platform.',
          ],
        },
      ],
    },
  },
  {
    id: 'data-protection',
    icon: Lock,
    title: '3. Data Protection & Confidentiality',
    content: {
      intro: 'Your privacy and confidentiality are taken seriously. Mental health data is classified as Special Category data under UK GDPR.',
      subSections: [
        {
          heading: 'How we protect your data:',
          bullets: [
            'All data is encrypted at rest (AES-256) and in transit (TLS 1.3).',
            'Strict Row-Level Security (RLS) ensures only you and your connected therapist can access your data.',
            'We do not sell, rent, or share your personal data with third parties for marketing.',
            'Audit logs record all access to sensitive data for accountability.',
          ],
        },
        {
          heading: 'Data retention:',
          bullets: [
            'You may request deletion of your account and data at any time via Profile Settings.',
            'Certain anonymised analytical data may be retained for platform improvement.',
            'For full details, see our Privacy Policy at theralinkapp.lovable.app/privacy-policy.',
          ],
        },
      ],
    },
  },
  {
    id: 'user-responsibilities',
    icon: Users,
    title: '4. User Responsibilities',
    content: {
      intro: 'By using Theralink you agree to:',
      bullets: [
        'Use the platform only for personal mental health support and not for any unlawful purpose.',
        'Provide accurate information during onboarding and account setup.',
        'Not share your login credentials with others.',
        'Not attempt to access other users\' data.',
        'Seek emergency professional support if your safety is at risk.',
        'Treat other community members with respect in Peer Circles.',
        'Not use the platform to harass, threaten, or harm others.',
      ],
      paragraphs: ['Violation of these terms may result in account suspension or termination.'],
    },
  },
  {
    id: 'data-sensitivity',
    icon: Shield,
    title: '5. Mental Health Data Sensitivity',
    content: {
      intro: 'You understand and consent that:',
      bullets: [
        'The information you share on Theralink (check-ins, journal entries, chat conversations, assessments) is sensitive mental health data.',
        'This data is processed to provide personalised support features.',
        'Your connected therapist (if any) can access data you share with them as part of your therapeutic relationship.',
        'AI-generated insights are not clinical assessments and should not be relied upon as such.',
        'Theralink uses privacy-preserving AI models. Your conversations with Thera (the AI companion) are used to provide in-session responses only.',
      ],
    },
  },
  {
    id: 'liability',
    icon: Scale,
    title: '6. Limitation of Liability',
    content: {
      intro: 'To the maximum extent permitted by law:',
      bullets: [
        'Theralink provides the platform "as is" without warranties of any kind.',
        'Theralink is not liable for any emotional distress, harm, or adverse outcomes arising from use of the platform.',
        'Theralink is not responsible for the conduct or advice of independent therapists on the platform.',
        'Theralink\'s total liability to you for any claims shall not exceed the amount you paid for the service in the preceding 12 months.',
      ],
      paragraphs: ['These limitations do not apply where prohibited by applicable law (e.g., in cases of gross negligence or fraud).'],
    },
  },
  {
    id: 'governing-law',
    icon: Gavel,
    title: '7. Governing Law',
    content: {
      intro: 'These Terms are governed by the laws of England and Wales. Any disputes arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts of England and Wales.',
      bullets: [
        'If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.',
        'Our failure to enforce any right or provision of these Terms will not be considered a waiver of those rights.',
        'These Terms constitute the entire agreement between you and Theralink with respect to your use of the platform.',
      ],
    },
  },
];

const TABLE_OF_CONTENTS = [
  { id: 'platform-scope', label: '1. Platform Scope' },
  { id: 'clinical-responsibility', label: '2. Clinical Responsibility & Crisis Disclaimer' },
  { id: 'data-protection', label: '3. Data Protection & Confidentiality' },
  { id: 'user-responsibilities', label: '4. User Responsibilities' },
  { id: 'data-sensitivity', label: '5. Mental Health Data Sensitivity' },
  { id: 'liability', label: '6. Limitation of Liability' },
  { id: 'governing-law', label: '7. Governing Law' },
];

function SectionBody({ content }: { content: SectionContent }) {
  return (
    <div className="space-y-4">
      {content.intro && (
        <p className="text-sm text-foreground leading-relaxed">{content.intro}</p>
      )}
      {content.paragraphs && content.paragraphs.map((p, i) => (
        <p key={i} className="text-sm text-muted-foreground leading-relaxed">{p}</p>
      ))}
      {content.bullets && (
        <ul className="space-y-2">
          {content.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
              <span className="leading-relaxed">{b}</span>
            </li>
          ))}
        </ul>
      )}
      {content.subSections && content.subSections.map((sub, i) => (
        <div key={i} className="space-y-2">
          <p className="text-sm font-medium text-foreground">{sub.heading}</p>
          <ul className="space-y-2 pl-1">
            {sub.bullets.map((b, j) => (
              <li key={j} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0" />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Terms() {
  return (
    <div className="min-h-screen bg-background pb-28 md:pb-8">
      {/* Header */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-bold text-foreground tracking-wide">THERALINK</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium text-foreground">Terms of Service</span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-10">
        {/* Title block */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h1 className="text-3xl font-bold text-foreground">Terms of Service</h1>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
              Effective immediately
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            Last updated: <strong>26 March 2026</strong> &nbsp;·&nbsp; These Terms govern your use of Theralink operated by Theralink Ltd.
          </p>

          <div className="mt-5 p-4 bg-destructive/8 border border-destructive/25 rounded-xl text-sm text-destructive font-medium flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>
              Theralink is a support tool, <strong>NOT</strong> a crisis service or clinical treatment.
              If you are in immediate danger, call emergency services now.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 items-start">

          {/* Table of contents — sticky sidebar on desktop */}
          <aside className="hidden md:block sticky top-20">
            <div className="border border-border rounded-xl p-4 bg-card">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Contents</p>
              <nav className="space-y-1">
                {TABLE_OF_CONTENTS.map(item => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block text-xs text-muted-foreground hover:text-primary transition-colors py-1 pl-2 border-l-2 border-transparent hover:border-primary/50 leading-snug"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Sections */}
          <div className="space-y-6">
            {/* Intro paragraph */}
            <p className="text-muted-foreground leading-relaxed text-sm">
              These Terms of Service ("Terms") govern your use of the Theralink platform. By creating an account or using our services, you agree to be bound by these Terms. Please read them carefully.
            </p>

            {sections.map((section) => (
              <div
                key={section.id}
                id={section.id}
                className="border border-border border-l-4 border-l-primary/30 rounded-xl p-6 bg-card scroll-mt-24"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <section.icon className="h-4 w-4 text-primary" />
                  </div>
                  <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
                </div>
                <SectionBody content={section.content} />
              </div>
            ))}

            {/* Contact */}
            <div className="mt-4 p-6 bg-muted/40 rounded-xl border border-border">
              <h2 className="font-semibold text-foreground mb-1">Questions about these Terms?</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Our legal and privacy teams are happy to help.
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">Legal enquiries:</span>
                  <a href="mailto:legal@theralinkapp.me" className="text-primary hover:underline font-medium">
                    legal@theralinkapp.me
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">Data requests:</span>
                  <a href="mailto:privacy@theralinkapp.me" className="text-primary hover:underline font-medium">
                    privacy@theralinkapp.me
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">General:</span>
                  <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline font-medium">
                    info@theralinkapp.me
                  </a>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-border flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <Link to="/privacy-policy" className="text-primary hover:underline">Privacy Policy</Link>
                <span className="text-muted-foreground">·</span>
                <Link to="/get-help" className="text-primary hover:underline">Crisis Resources</Link>
                <span className="text-muted-foreground">·</span>
                <Link to="/dashboard" className="text-primary hover:underline">Back to App</Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
