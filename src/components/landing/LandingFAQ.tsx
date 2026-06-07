import { useEffect } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { faqItems } from '@/config/landing';
import { Link } from 'react-router-dom';
import { useFadeInOnScroll } from '@/hooks/useFadeInOnScroll';

export function LandingFAQ() {
  const { t } = useTranslation('landing');
  const fadeRef = useFadeInOnScroll<HTMLElement>();

  // Inject FAQPage JSON-LD for rich results
  useEffect(() => {
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: t(item.questionKey),
        acceptedAnswer: {
          '@type': 'Answer',
          text: t(item.answerKey),
        },
      })),
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-faq-ld', 'true');
    script.text = JSON.stringify(ld);
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [t]);

  return (
    <section
      ref={fadeRef}
      className="fade-section py-20 md:py-28 px-4"
      aria-labelledby="faq-heading"
    >
      <div className="max-w-2xl mx-auto">
        <h2
          id="faq-heading"
          className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-3 leading-snug"
        >
          {t('faq.heading')}
        </h2>
        <p className="text-muted-foreground text-center mb-12 text-base md:text-lg">
          {t('faq.subheading')}
        </p>

        <Accordion type="single" collapsible className="w-full space-y-3">
          {faqItems.map((item, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="rounded-xl border border-border/60 bg-card px-5 data-[state=open]:shadow-sm"
            >
              <AccordionTrigger className="text-left text-base font-medium text-foreground hover:no-underline">
                {t(item.questionKey)}
              </AccordionTrigger>
              <AccordionContent className="text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                <Trans
                  i18nKey={item.answerKey}
                  ns="landing"
                  components={{
                    privacy: <Link to="/privacy-policy" className="text-primary underline-offset-4 hover:underline" />,
                    pricing: <Link to="/become-therapist" className="text-primary underline-offset-4 hover:underline" />,
                    help: <Link to="/get-help" className="text-primary underline-offset-4 hover:underline" />,
                  }}
                />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
