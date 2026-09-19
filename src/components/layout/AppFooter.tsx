import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Slim footer rendered on internal authenticated pages (desktop only).
 * Mobile uses the bottom nav, so we hide this below md.
 */
export function AppFooter() {
  const { t } = useTranslation('layout');
  const year = new Date().getFullYear();
  return (
    <footer className="hidden md:block mt-12 border-t border-border/60 bg-background/60">
      <div className="w-full px-6 md:px-12 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
        <div>© {year} Theralink</div>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/privacy-policy" className="hover:text-primary transition-colors">{t('footer.privacy')}</Link>
          <Link to="/terms" className="hover:text-primary transition-colors">{t('footer.terms')}</Link>
          <Link to="/contact" className="hover:text-primary transition-colors">{t('footer.contact')}</Link>
          <Link to="/get-help" className="hover:text-primary transition-colors">{t('footer.getHelp')}</Link>
        </nav>
      </div>
    </footer>
  );
}

export default AppFooter;
