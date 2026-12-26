import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, ChevronRight, EyeOff, FileCheck, Lock, ShieldCheck, Trash2, UserCheck, BookOpenCheck } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { FROM_TRUST } from '@/components/legal/BackToTrust';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import heroPhoto from '@/assets/auth-misty-river.webp';
import { useSay } from '@/i18n/plain';

export default function Trust() {
  const say = useSay();
  const { t } = useTranslation('landing');
  usePageMeta({ title: t('trustCentre.meta.title'), description: t('trustCentre.meta.description') });
  const { hash } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!hash) return;
    // "All legal pages" in the footer opens straight at the documents, once the app's own reset to the top has run.
    const raf = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(raf);
  }, [hash]);

  const promises = [
    { icon: Lock, label: t('trustCentre.promises.encrypted', 'Encrypted, in transit and at rest') },
    { icon: EyeOff, label: t('trustCentre.promises.noTraining', 'Never used to train AI') },
    { icon: UserCheck, label: t('trustCentre.promises.youChoose', 'You choose who sees it') },
    { icon: Trash2, label: t('trustCentre.promises.delete', 'Delete it any time') },
  ];
  const learn = [
    { icon: ShieldCheck, title: t('trustCentre.learn.security.title', 'Security and privacy'), body: t('trustCentre.learn.security.body', 'How your data is protected.'), to: '/security-privacy' },
    { icon: BookOpenCheck, title: t('trustCentre.learn.clinical.title', 'Clinical evidence'), body: t('trustCentre.learn.clinical.body', 'The research behind the tools.'), to: '/clinical-evidence' },
    { icon: Bot, title: t('trustCentre.learn.ai.title', 'How AI is used'), body: t('trustCentre.learn.ai.body', 'What it does, and never does.'), to: '/ai-transparency' },
    { icon: FileCheck, title: t('trustCentre.learn.compliance.title', 'Privacy and compliance'), body: t('trustCentre.learn.compliance.body', 'GDPR and regional detail.'), to: '/dpia' },
  ];
  const docs = [
    { label: t('trustCentre.links.privacyPolicy'), to: '/privacy-policy' },
    { label: t('trustCentre.links.terms'), to: '/terms' },
    { label: t('trustCentre.links.securityFaq'), to: '/security-faq' },
    { label: t('trustCentre.links.dpa'), to: '/dpa' },
    { label: t('trustCentre.links.incidentResponse'), to: '/security/incident-response' },
    { label: t('trustCentre.links.safeguarding'), to: '/safeguarding' },
    { label: t('trustCentre.links.officialTheralink'), to: '/official-theralink' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PhotoHeader
        image={heroPhoto}
        back={{ label: t('trustCentre.backToHome'), fallback: '/' }}
        kicker={t('trustCentre.kicker', 'Trust Centre')}
        title={<>{t('trustCentre.title1', 'Your privacy,')} <span className="italic font-light">{t('trustCentre.title2', 'in plain words.')}</span></>}
        subtitle={t('trustCentre.subtitle', 'How we keep the most personal things you share safe.')}
      />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 md:px-6">
        <ul className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {promises.map(({ icon: Icon, label }) => (
            <li key={label} className="rounded-[18px] border border-border/70 bg-card p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-4 w-4" /></span>
              <p className="mt-2.5 text-[14px] font-semibold leading-snug text-foreground">{label}</p>
            </li>
          ))}
        </ul>

        <section aria-labelledby="trust-learn" className="mt-8">
          <h2 id="trust-learn" className="font-display text-[22px] text-foreground">{t('trustCentre.learnTitle', 'Learn more')}</h2>
          <ul className="mt-3 overflow-hidden rounded-[18px] border border-border/70 bg-card">
            {learn.map(({ icon: Icon, title, body, to }, i) => (
              <li key={to} className={i ? 'border-t border-border/60' : ''}>
                <Link to={to} state={FROM_TRUST} className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/30">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary" aria-hidden="true"><Icon className="h-4 w-4" /></span>
                  <span className="flex-1">
                    <span className="block text-[15px] font-semibold text-foreground">{title}</span>
                    <span className="block text-[12.5px] text-muted-foreground">{body}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="trust-docs" className="mt-8">
          <h2 id="trust-docs" className="scroll-mt-24 font-display text-[22px] text-foreground">{t('trustCentre.docsTitle', 'Documents')}</h2>
          <ul className="mt-3 overflow-hidden rounded-[18px] border border-border/70 bg-card">
            {docs.map((d, i) => (
              <li key={d.to} className={i ? 'border-t border-border/60' : ''}>
                <Link to={d.to} state={FROM_TRUST} className="flex items-center justify-between px-4 py-3.5 text-[14.5px] text-foreground hover:bg-muted/30">
                  {d.label}<ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="trust-ask" className="mt-6 rounded-[20px] border border-border/70 bg-card p-5">
          <h2 id="trust-ask" className="font-sans text-[16px] font-semibold text-foreground">{t('trustCentre.askTitle', 'Questions about your data?')}</h2>
          <p className="mt-0.5 text-[13.5px] text-muted-foreground">{t('trustCentre.askBody', "Email us and we'll get back to you.")}</p>
          <a href="mailto:info@theralinkapp.me" className="mt-3.5 flex h-[50px] items-center justify-center rounded-full bg-forest text-[15px] font-semibold text-forest-foreground hover:bg-forest/90">{t('trustCentre.emailUs', 'Email us')}</a>
          <p className="mt-2 text-center text-[13px] text-muted-foreground">info@theralinkapp.me</p>
        </section>

        <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">{t('trustCentre.disclaimer')}</p>
      </main>
    </div>
  );
}
