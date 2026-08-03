import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

const FAQS = [
  {
    q: 'Where is my data stored?',
    a: 'Your information is stored on managed cloud infrastructure (Supabase, provided through Lovable Cloud), with primary data held in the UK and EU. Where a sub-processor operates outside the UK, we rely on Standard Contractual Clauses.',
  },
  {
    q: 'Is my information encrypted?',
    a: 'Yes. All traffic is encrypted in transit using TLS, and data is encrypted at rest on managed infrastructure. Backups inherit the same encryption. We do not use end-to-end encryption, because that would prevent the sharing and support features you choose to use.',
  },
  {
    q: 'Who can access my information?',
    a: 'Only you, and any therapist you explicitly choose to share with. Access rules are enforced at the database level, so one therapist cannot see another therapist\u2019s clients. Sensitive therapist actions are written to an audit log.',
  },
  {
    q: 'Does Theralink sell user data?',
    a: 'No. We never sell or rent personal information, and we do not share data with advertisers or profiling vendors.',
  },
  {
    q: 'Can AI read my information?',
    a: 'AI features process only the content needed to generate what you asked for, such as a reflection or a summary. Your mental health content is never used to train AI models, and model providers do not retain it for training.',
  },
  {
    q: 'How is my account protected?',
    a: 'Accounts use secure authentication with leaked-password checking, optional two-step verification, new-device sign-in alerts, and the ability to sign out of other devices at any time.',
  },
  {
    q: 'Can therapists export their data?',
    a: 'Yes. Therapists can export client progress reports and session documentation as PDFs, and can request a full export of their account data by emailing us.',
  },
  {
    q: 'What happens if there is a security incident?',
    a: 'We follow a documented incident response process. Where a personal data breach affects users, we notify the UK ICO within 72 hours where required and inform affected users directly.',
  },
  {
    q: 'How can I contact the team regarding privacy?',
    a: 'Email info@theralinkapp.me. We respond to data protection requests within one month.',
  },
];

export default function SecurityFAQ() {
  usePageMeta({
    title: 'Security FAQ',
    description:
      'Answers to common questions about how Theralink stores, encrypts and protects your information.',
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

        <header className="space-y-3 mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">Security FAQ</h1>
          <p className="text-muted-foreground leading-relaxed">
            Straight answers to the questions clients, therapists and organisations ask most often.
          </p>
        </header>

        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((f, i) => (
            <AccordionItem key={f.q} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="text-sm text-muted-foreground mt-10">
          Still have a question? Email{' '}
          <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
            info@theralinkapp.me
          </a>{' '}
          or read the{' '}
          <Link to="/security-privacy" className="text-primary hover:underline">
            Security &amp; Privacy
          </Link>{' '}
          page.
        </p>
      </div>
    </div>
  );
}
