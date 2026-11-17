import { usePageMeta } from '@/hooks/usePageMeta';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';

function getWhatAiDoesNotDo(t: TFunction): string[] {
  return [
    t('aiTransparency.doesNotDo.item1'),
    t('aiTransparency.doesNotDo.item2'),
    t('aiTransparency.doesNotDo.item3'),
    t('aiTransparency.doesNotDo.item4'),
    t('aiTransparency.doesNotDo.item5'),
    t('aiTransparency.doesNotDo.item6'),
    t('aiTransparency.doesNotDo.item7'),
    t('aiTransparency.doesNotDo.item8'),
    t('aiTransparency.doesNotDo.item9'),
  ];
}

function getResponsibleAiPrinciples(t: TFunction): [string, string][] {
  return [
    [t('aiTransparency.principles.transparencyTitle'), t('aiTransparency.principles.transparencyBody')],
    [t('aiTransparency.principles.privacyTitle'), t('aiTransparency.principles.privacyBody')],
    [t('aiTransparency.principles.oversightTitle'), t('aiTransparency.principles.oversightBody')],
    [t('aiTransparency.principles.fairnessTitle'), t('aiTransparency.principles.fairnessBody')],
    [t('aiTransparency.principles.improvementTitle'), t('aiTransparency.principles.improvementBody')],
    [t('aiTransparency.principles.safetyTitle'), t('aiTransparency.principles.safetyBody')],
  ];
}

export default function AITransparency() {
  usePageMeta(PUBLIC_SHARE_META['/ai-transparency']);
  const navigate = useNavigate();
  const { t } = useTranslation('legal');
  const whatAiDoesNotDo = getWhatAiDoesNotDo(t);
  const responsibleAiPrinciples = getResponsibleAiPrinciples(t);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell>
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel={t('aiTransparency.backAriaLabel')} />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <h1 className="font-display text-3xl md:text-4xl tracking-tight text-foreground">
          {t('aiTransparency.headerTitle')}
        </h1>
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/20">
          <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground/90 leading-relaxed">
            {t('aiTransparency.introBanner')}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">{t('aiTransparency.section1.title')}</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>
              <Trans t={t} i18nKey="aiTransparency.section1.item1" components={{ 1: <strong /> }} />
            </li>
            <li>
              <Trans t={t} i18nKey="aiTransparency.section1.item2" components={{ 1: <strong /> }} />
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">{t('aiTransparency.section2.title')}</h2>
          <p className="text-sm text-foreground/90 leading-relaxed">
            {t('aiTransparency.section2.para1')}
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            <Trans t={t} i18nKey="aiTransparency.section2.para2" components={{ 1: <strong /> }} />
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            {t('aiTransparency.section2.para3')}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">{t('aiTransparency.section3.title')}</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>
              <Trans t={t} i18nKey="aiTransparency.section3.item1" components={{ 1: <strong />, 3: <strong /> }} />
            </li>
            <li>
              {t('aiTransparency.section3.item2')}
            </li>
            <li>
              {t('aiTransparency.section3.item3')}
            </li>
            <li>
              <Trans t={t} i18nKey="aiTransparency.section3.item4" components={{ 1: <strong />, 3: <strong /> }} />
            </li>
            <li>
              <Trans t={t} i18nKey="aiTransparency.section3.item5" components={{ 1: <strong /> }} />
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">{t('aiTransparency.section4.title')}</h2>
          <ul className="space-y-2 text-sm text-foreground/90 leading-relaxed">
            {whatAiDoesNotDo.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <X aria-hidden className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">{t('aiTransparency.section5.title')}</h2>
          <p className="text-sm text-foreground/90 leading-relaxed">
            {t('aiTransparency.section5.body')}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">{t('aiTransparency.section6.title')}</h2>
          <ul className="space-y-2 text-sm text-foreground/90 leading-relaxed">
            {responsibleAiPrinciples.map(([title, body]) => (
              <li key={title}>
                <strong className="text-foreground">{title}.</strong> {body}
              </li>
            ))}
          </ul>
        </section>

        <p className="text-xs text-muted-foreground pt-2 border-t border-border/40">
          <Trans
            t={t}
            i18nKey="aiTransparency.footerLine"
            components={{ 1: <a href="/trust" className="text-primary hover:underline" /> }}
          />
        </p>

      </main>

      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
