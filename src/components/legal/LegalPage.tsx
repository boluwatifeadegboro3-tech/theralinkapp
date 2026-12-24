import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useSay } from '@/i18n/plain';

interface TocItem { id: string; label: string }

const slug = (text: string, i: number) =>
  `${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 48) || 'section'}-${i + 1}`;

/**
 * One shared layout for every legal page: plain header, dates on one line, the
 * crisis link, an "On this page" list built from the page's h2 headings, readable
 * body text and a short footer. Pages keep their own wording unchanged.
 */
export function LegalPage({ title, meta, intro, back = '/', action, children }: {
  title: ReactNode;
  action?: ReactNode;
  meta?: ReactNode;
  intro?: ReactNode;
  back?: string;
  children: ReactNode;
}) {
  const say = useSay();
  const { t } = useTranslation('legal');
  const body = useRef<HTMLDivElement>(null);
  const [toc, setToc] = useState<TocItem[]>([]);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Before first paint, so the list never pushes the text down after it appears.
  useLayoutEffect(() => {
    const headings = Array.from(body.current?.querySelectorAll('h2') ?? []);
    setToc(headings.map((h, i) => {
      const target = (h.closest('section') as HTMLElement | null) ?? h;
      if (!target.id) target.id = slug(h.textContent ?? '', i);
      target.classList.add('scroll-mt-20');
      return { id: target.id, label: (h.textContent ?? '').trim() };
    }));
  }, [children]);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5 px-4 py-3 md:px-6">
          <SmartBackButton fallback={back} label="" ariaLabel={t('legalPage.back', 'Back')} size="icon" />
          <span className="text-[14px] text-muted-foreground">{t('legalPage.crumb', 'Legal')}</span>
          {action && <div className="ml-auto">{action}</div>}
        </div>
      </div>

      {/* Extra wrapper so the app-wide 'fill the width' rule for page > div keeps this column bounded. */}
      <main><div><div className="mx-auto w-full max-w-3xl px-4 pb-12 md:px-6">
        <p className="mt-6 font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-primary">{t('legalPage.kicker', 'Legal')}</p>
        <h1 className="mt-1.5 font-display text-[32px] leading-[1.1] tracking-tight text-foreground md:text-[40px]">{title}</h1>
        {meta && <p className="mt-2 text-[13px] text-muted-foreground">{meta}</p>}

        <Link to="/get-help" className="mt-4 flex items-center gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 text-[14px] text-muted-foreground hover:bg-muted/40">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {t('legalPage.dangerLead', 'In danger now?')} <span className="font-semibold text-destructive">{t('legalPage.dangerLink', 'Get help now')} →</span>
        </Link>

        {toc.length >= 3 && (
          <details className="group mt-4 overflow-hidden rounded-[18px] border border-border/70 bg-card" open>
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground [&::-webkit-details-marker]:hidden">
              {t('legalPage.onThisPage', 'On this page')}
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <nav aria-label={t('legalPage.onThisPage', 'On this page')}>
              <ul>
                {toc.map((item) => (
                  <li key={item.id} className="border-t border-border/60">
                    <a href={`#${item.id}`} className="block px-4 py-2.5 text-[14.5px] text-foreground hover:bg-muted/30">{item.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        )}

        {intro && <div className="mt-8 text-[15px] leading-[1.65] text-foreground/85">{intro}</div>}

        <div
          ref={body}
          className="mt-8 space-y-8 [&_h2]:font-display [&_h2]:text-[21px] [&_h2]:font-normal [&_h2]:leading-snug [&_h2]:text-foreground [&_h3]:font-sans [&_h3]:text-[16px] [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:text-[15px] [&_li]:leading-[1.65] [&_li]:text-foreground/85 [&_p]:text-[15px] [&_p]:leading-[1.65] [&_p]:text-foreground/85"
        >
          {children}
        </div>

        <footer className="mt-10 space-y-2 border-t border-border/70 pt-4 text-[13px] text-muted-foreground">
          <p>{t('legalPage.questions', 'Questions?')} <a href="mailto:info@theralinkapp.me" className="font-semibold text-forest">info@theralinkapp.me</a></p>
          <p className="flex flex-wrap gap-x-2 gap-y-1">
            {t('legalPage.alsoSee', 'Also see:')}
            <Link to="/privacy-policy" className="font-semibold text-forest">{t('legalPage.privacy', 'Privacy Policy')}</Link>·
            <Link to="/terms" className="font-semibold text-forest">{t('legalPage.terms', 'Terms of Use')}</Link>·
            <Link to="/trust" className="font-semibold text-forest">{t('legalPage.trust', 'Trust Centre')}</Link>
          </p>
        </footer>
      </div></div></main>
    </div>
  );
}
