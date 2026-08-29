import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Lock, Brain, Bot, FileCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

const CARDS = [
  {
    icon: Lock,
    emoji: '🔒',
    title: 'Security & Privacy',
    body: 'Learn how we protect your personal information, secure our infrastructure and safeguard your data.',
    cta: 'Learn more',
    to: '/security-privacy',
  },
  {
    icon: Brain,
    emoji: '🧠',
    title: 'Clinical Evidence',
    body: 'Learn about the research, evidence-based approaches and validated assessment tools that inform Theralink.',
    cta: 'View evidence',
    to: '/clinical-evidence',
  },
  {
    icon: Bot,
    emoji: '🤖',
    title: 'AI Transparency',
    body: 'Understand exactly how AI is used within Theralink, where human oversight exists and what AI never does.',
    cta: 'Learn more',
    to: '/ai-transparency',
  },
  {
    icon: FileCheck,
    emoji: '📄',
    title: 'Privacy & Compliance',
    body: 'How we handle privacy and data protection, with regional detail where it applies.',
    cta: 'View compliance',
    to: '/dpia',
  },
];

const MORE_LINKS = [
  { label: 'Official Theralink', to: '/official-theralink' },
  { label: 'Security FAQ', to: '/security-faq' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Data Processing Agreement', to: '/dpa' },
  { label: 'Incident Response', to: '/security/incident-response' },
  { label: 'Safeguarding Policy', to: '/safeguarding' },
  { label: 'Terms of Use', to: '/terms' },
];

export default function Trust() {
  usePageMeta({
    title: 'Trust Centre',
    description:
      'Theralink Trust Centre: security, privacy, clinical evidence, AI transparency and GDPR compliance in one place.',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
          </Button>
        </div>

        {/* Hero */}
        <header className="space-y-4 mb-10">
          <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">Trust Centre</h1>
          <p className="text-lg text-foreground/80 leading-relaxed">
            Your privacy, security and trust are at the heart of everything we build.
          </p>
          <p className="text-muted-foreground leading-relaxed max-w-2xl">
            At Theralink, we understand that mental health information is among the most sensitive
            data a person can share. Protecting that information is one of our highest priorities.
            Everything we build is guided by privacy, transparency, security and responsible use of
            technology.
          </p>
        </header>

        <div className="w-full h-px bg-card-border mb-10" />

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CARDS.map((c) => (
            <Card
              key={c.title}
              className="transition-shadow hover:shadow-md focus-within:shadow-md"
            >
              <CardContent className="p-6 flex flex-col h-full gap-3">
                <div className="flex items-center gap-2">
                  <c.icon aria-hidden className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-medium text-foreground">{c.title}</h2>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">{c.body}</p>
                <Button variant="outline" size="sm" asChild className="self-start mt-1">
                  <Link to={c.to}>
                    {c.cta}
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* More documentation */}
        <section className="mt-12">
          <h2 className="eyebrow mb-4">More documentation</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {MORE_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-sm text-primary hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground mt-6">
            Questions about privacy or security? Email{' '}
            <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
              info@theralinkapp.me
            </a>
            .
          </p>
          <p className="text-xs text-muted-foreground mt-4">
            This page is maintained by the Theralink team to answer common security and privacy
            questions about the platform. It describes our own practices and is not an independent
            certification or audit.
          </p>
        </section>
      </div>
    </div>
  );
}
