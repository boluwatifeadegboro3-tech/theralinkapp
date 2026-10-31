import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, ArrowRight, Lock, Brain, Bot, FileCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

function buildCards(t: TFunction) {
  return [
    {
      icon: Lock,
      emoji: '🔒',
      title: t('trustCentre.cards.security.title'),
      body: t('trustCentre.cards.security.body'),
      cta: t('trustCentre.cards.security.cta'),
      to: '/security-privacy',
    },
    {
      icon: Brain,
      emoji: '🧠',
      title: t('trustCentre.cards.clinical.title'),
      body: t('trustCentre.cards.clinical.body'),
      cta: t('trustCentre.cards.clinical.cta'),
      to: '/clinical-evidence',
    },
    {
      icon: Bot,
      emoji: '🤖',
      title: t('trustCentre.cards.ai.title'),
      body: t('trustCentre.cards.ai.body'),
      cta: t('trustCentre.cards.ai.cta'),
      to: '/ai-transparency',
    },
    {
      icon: FileCheck,
      emoji: '📄',
      title: t('trustCentre.cards.compliance.title'),
      body: t('trustCentre.cards.compliance.body'),
      cta: t('trustCentre.cards.compliance.cta'),
      to: '/dpia',
    },
  ];
}

function buildMoreLinks(t: TFunction) {
  return [
    { label: t('trustCentre.links.officialTheralink'), to: '/official-theralink' },
    { label: t('trustCentre.links.securityFaq'), to: '/security-faq' },
    { label: t('trustCentre.links.privacyPolicy'), to: '/privacy-policy' },
    { label: t('trustCentre.links.dpa'), to: '/dpa' },
    { label: t('trustCentre.links.incidentResponse'), to: '/security/incident-response' },
    { label: t('trustCentre.links.safeguarding'), to: '/safeguarding' },
    { label: t('trustCentre.links.terms'), to: '/terms' },
  ];
}

export default function Trust() {
  const { t } = useTranslation('landing');
  usePageMeta({
    title: t('trustCentre.meta.title'),
    description: t('trustCentre.meta.description'),
  });

  const CARDS = buildCards(t);
  const MORE_LINKS = buildMoreLinks(t);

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
              {t('trustCentre.backToHome')}
            </Link>
          </Button>
        </div>

        {/* Hero */}
        <header className="space-y-4 mb-10">
          <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">{t('trustCentre.heading')}</h1>
          <p className="text-lg text-foreground/80 leading-relaxed">
            {t('trustCentre.tagline')}
          </p>
          <p className="text-muted-foreground leading-relaxed max-w-2xl">
            {t('trustCentre.intro')}
          </p>
        </header>

        <div className="w-full h-px bg-card-border mb-10" />

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CARDS.map((c) => (
            <Card
              key={c.title}
              className="transition-shadow hover:shadow-lift focus-within:shadow-md"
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
          <h2 className="eyebrow mb-4">{t('trustCentre.moreDocs')}</h2>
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
            {t('trustCentre.questionsPrefix')}{' '}
            <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
              info@theralinkapp.me
            </a>
            .
          </p>
          <p className="text-xs text-muted-foreground mt-4">
            {t('trustCentre.disclaimer')}
          </p>
        </section>
      </div>
    </div>
  );
}
