import { Link } from 'react-router-dom';

/**
 * Slim footer rendered on internal authenticated pages (desktop only).
 * Mobile uses the bottom nav, so we hide this below md.
 */
export function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="hidden md:block mt-12 border-t border-border/60 bg-background/60">
      <div className="w-full px-6 md:px-12 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
        <div>© {year} TheraLink</div>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
          <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
          <Link to="/get-help" className="hover:text-primary transition-colors">Get help</Link>
        </nav>
      </div>
    </footer>
  );
}

export default AppFooter;
