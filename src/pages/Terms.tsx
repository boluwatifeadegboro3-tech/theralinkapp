import { usePageMeta } from '@/hooks/usePageMeta';
import { LegalPage } from '@/components/legal/LegalPage';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Shield, AlertTriangle, Lock, FileText, Users, Scale, Gavel } from 'lucide-react';
import { useSay } from '@/i18n/plain';

interface SectionContent {
  intro?: string;
  paragraphs?: string[];
  bullets?: string[];
  subSections?: { heading: string; bullets: string[] }[];
}

function getSections(t: TFunction): {
  id: string;
  icon: React.ElementType;
  title: string;
  content: SectionContent;
}[] {
  return [
    {
      id: 'platform-scope',
      icon: FileText,
      title: t('terms.section1.title'),
      content: {
        intro: t('terms.section1.intro'),
        paragraphs: [t('terms.section1.para1')],
        bullets: [
          t('terms.section1.bullet1'),
          t('terms.section1.bullet2'),
          t('terms.section1.bullet3'),
        ],
      },
    },
    {
      id: 'clinical-responsibility',
      icon: AlertTriangle,
      title: t('terms.section2.title'),
      content: {
        intro: t('terms.section2.intro'),
        subSections: [
          {
            heading: t('terms.section2.sub1Heading'),
            bullets: [
              t('terms.section2.sub1Bullet1'),
              t('terms.section2.sub1Bullet2'),
              t('terms.section2.sub1Bullet3'),
            ],
          },
          {
            heading: t('terms.section2.sub2Heading'),
            bullets: [
              t('terms.section2.sub2Bullet1'),
              t('terms.section2.sub2Bullet2'),
              t('terms.section2.sub2Bullet3'),
            ],
          },
        ],
      },
    },
    {
      id: 'data-protection',
      icon: Lock,
      title: t('terms.section3.title'),
      content: {
        intro: t('terms.section3.intro'),
        subSections: [
          {
            heading: t('terms.section3.sub1Heading'),
            bullets: [
              t('terms.section3.sub1Bullet1'),
              t('terms.section3.sub1Bullet2'),
              t('terms.section3.sub1Bullet3'),
              t('terms.section3.sub1Bullet4'),
            ],
          },
          {
            heading: t('terms.section3.sub2Heading'),
            bullets: [
              t('terms.section3.sub2Bullet1'),
              t('terms.section3.sub2Bullet2'),
              t('terms.section3.sub2Bullet3'),
            ],
          },
        ],
      },
    },
    {
      id: 'user-responsibilities',
      icon: Users,
      title: t('terms.section4.title'),
      content: {
        intro: t('terms.section4.intro'),
        bullets: [
          t('terms.section4.bullet1'),
          t('terms.section4.bullet2'),
          t('terms.section4.bullet3'),
          t('terms.section4.bullet4'),
          t('terms.section4.bullet5'),
          t('terms.section4.bullet6'),
          t('terms.section4.bullet7'),
        ],
        paragraphs: [t('terms.section4.para1')],
      },
    },
    {
      id: 'data-sensitivity',
      icon: Shield,
      title: t('terms.section5.title'),
      content: {
        intro: t('terms.section5.intro'),
        bullets: [
          t('terms.section5.bullet1'),
          t('terms.section5.bullet2'),
          t('terms.section5.bullet3'),
          t('terms.section5.bullet4'),
          t('terms.section5.bullet5'),
        ],
      },
    },
    {
      id: 'liability',
      icon: Scale,
      title: t('terms.section6.title'),
      content: {
        intro: t('terms.section6.intro'),
        bullets: [
          t('terms.section6.bullet1'),
          t('terms.section6.bullet2'),
          t('terms.section6.bullet3'),
          t('terms.section6.bullet4'),
        ],
        paragraphs: [t('terms.section6.para1')],
      },
    },
    {
      id: 'governing-law',
      icon: Gavel,
      title: t('terms.section7.title'),
      content: {
        intro: t('terms.section7.intro'),
        bullets: [
          t('terms.section7.bullet1'),
          t('terms.section7.bullet2'),
          t('terms.section7.bullet3'),
        ],
      },
    },
  ];
}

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
  const say = useSay();
  usePageMeta(PUBLIC_SHARE_META['/terms']);
  const { t } = useTranslation('legal');
  const sections = getSections(t);

  return (
    <LegalPage
      title={t('terms.pageTitle')}
      meta={<>{t('terms.effectiveBadge')} · <Trans t={t} i18nKey="terms.lastUpdatedLine" components={{ 1: <strong className="font-semibold" /> }} /></>}
      intro={(
        <>
          <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 text-[14px] text-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            <span><Trans t={t} i18nKey="terms.disclaimerBanner" components={{ 1: <strong /> }} /></span>
          </p>
          <p className="mt-3">{t('terms.introParagraph')}</p>
        </>
      )}
    >
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="space-y-3">
          <h2>{section.title}</h2>
          <SectionBody content={section.content} />
        </section>
      ))}

      <section className="space-y-3">
        <h2>{t('terms.contactHeading')}</h2>
        <p>{t('terms.contactSubheading')}</p>
        <ul className="space-y-1.5 text-[15px]">
          <li><span className="text-muted-foreground">{t('terms.contactLegalLabel')}</span> <a href="mailto:legal@theralinkapp.me" className="font-medium text-forest hover:underline">legal@theralinkapp.me</a></li>
          <li><span className="text-muted-foreground">{t('terms.contactDataLabel')}</span> <a href="mailto:privacy@theralinkapp.me" className="font-medium text-forest hover:underline">privacy@theralinkapp.me</a></li>
          <li><span className="text-muted-foreground">{t('terms.contactGeneralLabel')}</span> <a href="mailto:info@theralinkapp.me" className="font-medium text-forest hover:underline">info@theralinkapp.me</a></li>
        </ul>
      </section>
    </LegalPage>
  );
}
