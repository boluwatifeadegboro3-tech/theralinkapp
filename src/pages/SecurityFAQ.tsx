import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

function getFaqs(t: TFunction) {
  return [
    { q: t('securityFAQ.faq1.q'), a: t('securityFAQ.faq1.a') },
    { q: t('securityFAQ.faq2.q'), a: t('securityFAQ.faq2.a') },
    { q: t('securityFAQ.faq3.q'), a: t('securityFAQ.faq3.a') },
    { q: t('securityFAQ.faq4.q'), a: t('securityFAQ.faq4.a') },
    { q: t('securityFAQ.faq5.q'), a: t('securityFAQ.faq5.a') },
    { q: t('securityFAQ.faq6.q'), a: t('securityFAQ.faq6.a') },
    { q: t('securityFAQ.faq7.q'), a: t('securityFAQ.faq7.a') },
    { q: t('securityFAQ.faq8.q'), a: t('securityFAQ.faq8.a') },
    { q: t('securityFAQ.faq9.q'), a: t('securityFAQ.faq9.a') },
  ];
}

export default function SecurityFAQ() {
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('securityFAQ.pageTitle'),
    description: t('securityFAQ.pageDescription'),
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const faqs = getFaqs(t);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/trust">
              <ArrowLeft className="h-4 w-4 mr-1" />
              {t('securityFAQ.backToTrust')}
            </Link>
          </Button>
        </div>

        <header className="space-y-3 mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">{t('securityFAQ.title')}</h1>
          <p className="text-muted-foreground leading-relaxed">
            {t('securityFAQ.subtitle')}
          </p>
        </header>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="text-sm text-muted-foreground mt-10">
          <Trans
            t={t}
            i18nKey="securityFAQ.footerLine"
            components={{
              1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" />,
              2: <Link to="/security-privacy" className="text-primary hover:underline" />,
            }}
          />
        </p>
      </div>
    </div>
  );
}
