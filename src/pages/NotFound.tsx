import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

const NotFound = () => {
  // The host answers unknown URLs with 200, so this tag is what keeps them out of search.
  usePageMeta({ title: PAGE_META.notFound.title, description: PAGE_META.notFound.description, noIndex: true });
  const { t } = useTranslation('common');
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">{t('notFound.title')}</h1>
        <p className="mb-4 text-xl text-muted-foreground">{t('notFound.message')}</p>
        <a href="/" className="text-forest underline hover:text-forest/90">
          {t('notFound.returnHome')}
        </a>
      </div>
    </main>
  );
};

export default NotFound;
