import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { faqItems } from '@/config/landing';

const link = 'text-forest underline underline-offset-4';

/** What therapists ask before joining, with the same words given to search engines. */
export function TherapistFAQ() {
  const { t } = useTranslation('landing');

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-faq-ld', 'true');
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: t(item.questionKey),
        // The answers hold link markers such as <privacy>; search engines get the words only.
        acceptedAnswer: { '@type': 'Answer', text: t(item.answerKey).replace(/<\/?\w+>/g, '') },
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [t]);

  return (
    <section aria-labelledby="bt-faq">
      <h2 id="bt-faq" className="mb-4 font-display text-[26px] leading-tight text-foreground md:text-3xl">{t('faq.heading')}</h2>
      <Accordion type="single" collapsible className="divide-y divide-card-border rounded-2xl border border-card-border bg-card px-4">
        {faqItems.map((item) => (
          <AccordionItem key={item.questionKey} value={item.questionKey} className="border-0">
            <AccordionTrigger className="min-h-[52px] text-left text-[14.5px] font-semibold text-foreground hover:no-underline">{t(item.questionKey)}</AccordionTrigger>
            <AccordionContent className="text-[14.5px] leading-relaxed text-muted-foreground">
              <Trans
                i18nKey={item.answerKey}
                ns="landing"
                components={{
                  privacy: <Link to="/privacy-policy" className={link} />,
                  pricing: <Link to="#pricing" className={link} />,
                  help: <Link to="/get-help" className={link} />,
                }}
              />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
