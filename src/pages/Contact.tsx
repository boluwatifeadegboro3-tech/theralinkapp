import { Link } from "react-router-dom";
import { AlertTriangle, Building2, ChevronRight, CircleHelp, LifeBuoy, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useAuth } from "@/lib/auth";
import { PhotoHeader } from "@/components/layout/PhotoHeader";
import heroPhoto from "@/assets/landing-hero-forest.webp";
import { useSay } from '@/i18n/plain';

export default function Contact() {
  const say = useSay();
  const { t } = useTranslation('common');
  const { user } = useAuth();
  usePageMeta({ title: t('contactPage.meta.title'), description: t('contactPage.meta.description') });

  const quick = [
    { icon: CircleHelp, title: t('contactPage.quick.faqTitle', 'Common questions'), body: t('contactPage.quick.faqBody', 'How Theralink works.'), to: '/mental-health-app' },
    { icon: ShieldCheck, title: t('contactPage.quick.trustTitle', 'Privacy and security'), body: t('contactPage.quick.trustBody', 'Trust Centre.'), to: '/trust' },
    { icon: Building2, title: t('contactPage.quick.orgsTitle', 'For organisations'), body: t('contactPage.quick.orgsBody', 'Plans for teams and schools.'), to: '/organisations' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PhotoHeader
        image={heroPhoto}
        back={{ label: t('contactPage.backToHome'), fallback: '/' }}
        kicker={t('contactPage.kicker', 'Contact')}
        title={<>{t('contactPage.title1', "We're here")} <span className="italic font-light">{t('contactPage.title2', 'to help.')}</span></>}
      />
      <main className="mx-auto w-full max-w-xl px-4 pb-10 md:px-6">
        <section aria-labelledby="contact-email" className="mt-5 rounded-[20px] border border-border/70 bg-card p-5">
          <h2 id="contact-email" className="font-sans text-[16px] font-semibold text-foreground">{t('contactPage.sendEmail')}</h2>
          <p className="mt-0.5 text-[13.5px] text-muted-foreground">{t('contactPage.emailBody', 'Questions, feedback or partnerships.')}</p>
          <a href="mailto:info@theralinkapp.me" className="mt-3.5 flex h-[52px] items-center justify-center rounded-full bg-forest text-[15px] font-semibold text-forest-foreground hover:bg-forest/90">{t('contactPage.emailUs', 'Email us')}</a>
          <p className="mt-2 text-center text-[13px] text-muted-foreground">info@theralinkapp.me</p>
          {user && (
            <Link to="/support/tickets" className="mt-3 flex items-center justify-center gap-2 text-[14px] font-semibold text-forest">
              <LifeBuoy className="h-4 w-4" aria-hidden="true" />
              {t('contactPage.openTicket')}
            </Link>
          )}
        </section>

        <section aria-labelledby="contact-quick" className="mt-7">
          <h2 id="contact-quick" className="font-display text-[22px] text-foreground">{t('contactPage.quickTitle', 'Quick answers')}</h2>
          <ul className="mt-3 overflow-hidden rounded-[18px] border border-border/70 bg-card">
            {quick.map(({ icon: Icon, title, body, to }, i) => (
              <li key={to} className={i ? 'border-t border-border/60' : ''}>
                <Link to={to} className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/30">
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

        <Link to="/get-help" className="mt-4 flex items-center gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 text-[14px] text-muted-foreground hover:bg-muted/40">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {t('contactPage.dangerLead', 'In danger now?')} <span className="font-semibold text-destructive">{t('contactPage.dangerLink', 'Get help now')} →</span>
        </Link>
      </main>
    </div>
  );
}
