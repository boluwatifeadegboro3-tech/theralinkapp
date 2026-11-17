import { usePageMeta } from '@/hooks/usePageMeta';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Shield, AlertTriangle, Lock, FileText, Users, Scale, Gavel } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';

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

function getTableOfContents(t: TFunction) {
  return [
    { id: 'platform-scope', label: t('terms.section1.title') },
    { id: 'clinical-responsibility', label: t('terms.section2.title') },
    { id: 'data-protection', label: t('terms.section3.title') },
    { id: 'user-responsibilities', label: t('terms.section4.title') },
    { id: 'data-sensitivity', label: t('terms.section5.title') },
    { id: 'liability', label: t('terms.section6.title') },
    { id: 'governing-law', label: t('terms.section7.title') },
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
  usePageMeta(PUBLIC_SHARE_META['/terms']);
  const { t } = useTranslation('legal');
  const sections = getSections(t);
  const TABLE_OF_CONTENTS = getTableOfContents(t);

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-8">
      {/* Header */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <SmartBackButton fallback="/" label="" size="icon" />
          <Link to="/" className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-bold text-foreground tracking-wide">{t('terms.brandName')}</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium text-foreground">{t('terms.navCrumb')}</span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-10">
        {/* Title block */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h1 className="text-3xl font-bold text-foreground">{t('terms.pageTitle')}</h1>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
              {t('terms.effectiveBadge')}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            <Trans t={t} i18nKey="terms.lastUpdatedLine" components={{ 1: <strong /> }} />
          </p>

          <div className="mt-5 p-4 bg-destructive/8 border border-destructive/25 rounded-xl text-sm text-destructive font-medium flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>
              <Trans t={t} i18nKey="terms.disclaimerBanner" components={{ 1: <strong /> }} />
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 items-start">

          {/* Table of contents. sticky sidebar on desktop */}
          <aside className="hidden md:block sticky top-20">
            <div className="border border-border rounded-xl p-4 bg-card">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{t('terms.contentsLabel')}</p>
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
              {t('terms.introParagraph')}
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
              <h2 className="font-semibold text-foreground mb-1">{t('terms.contactHeading')}</h2>
              <p className="text-sm text-muted-foreground mb-4">
                {t('terms.contactSubheading')}
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">{t('terms.contactLegalLabel')}</span>
                  <a href="mailto:legal@theralinkapp.me" className="text-primary hover:underline font-medium">
                    legal@theralinkapp.me
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">{t('terms.contactDataLabel')}</span>
                  <a href="mailto:privacy@theralinkapp.me" className="text-primary hover:underline font-medium">
                    privacy@theralinkapp.me
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">{t('terms.contactGeneralLabel')}</span>
                  <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline font-medium">
                    info@theralinkapp.me
                  </a>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-border flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <Link to="/privacy-policy" className="text-primary hover:underline">{t('terms.footerPrivacyPolicy')}</Link>
                <span className="text-muted-foreground">·</span>
                <Link to="/get-help" className="text-primary hover:underline">{t('terms.footerCrisisResources')}</Link>
                <span className="text-muted-foreground">·</span>
                <Link to="/dashboard" className="text-primary hover:underline">{t('terms.footerBackToApp')}</Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
