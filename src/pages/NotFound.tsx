import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';
import { PAGE_META } from '@/config/pageMeta';
import { TheralinkLogo } from '@/components/TheralinkLogo';

const NotFound = () => {
  // The host answers unknown URLs with 200, so this tag is what keeps them out of search.
  usePageMeta({ title: PAGE_META.notFound.title, description: PAGE_META.notFound.description, noIndex: true });
  const { t } = useTranslation('common');
  const say = useSay();
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const links = [
    { to: '/moments/anxious', label: say("I can't stop worrying") },
    { to: '/mental-health', label: t('notFound.linkGuides', 'Read a short guide') },
    { to: '/get-help', label: t('notFound.linkHelp', 'Get crisis support') },
  ];

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-md">
        <TheralinkLogo size="md" />
        <h1 className="mt-6 font-display text-[36px] leading-tight tracking-tight text-foreground">
          {t('notFound.heading', "This page isn't here")}
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
          {t('notFound.body', 'The link may be old or mistyped. Nothing you saved has been lost.')}
        </p>
        <Link
          to="/"
          className="mt-7 flex h-[52px] items-center justify-center rounded-full bg-forest text-base font-semibold text-forest-foreground hover:opacity-90"
        >
          {t('notFound.returnHome')}
        </Link>
        <ul className="mt-6 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card">
          {links.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="flex min-h-[52px] items-center justify-between gap-3 px-5 py-3 text-[15px] font-medium text-foreground hover:bg-muted/40">
                {l.label}
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
};

export default NotFound;
