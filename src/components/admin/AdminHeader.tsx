import { Link } from 'react-router-dom';
import { runBackOverride } from '@/lib/backOverride';
import { ArrowLeft, RefreshCw, Search } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

interface AdminHeaderProps {
  loading: boolean;
  onRefresh: () => void;
  /** On Today there is nothing to go back to: the name leads to the app instead. */
  atHome: boolean;
  onSearch: () => void;
}

export function AdminHeader({ loading, onRefresh, atHome, onSearch }: AdminHeaderProps) {
  const { t } = useTranslation(['admin', 'common']);
  return (
    <header className="sticky top-0 z-40 bg-background/95 px-5 backdrop-blur-sm">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-2 py-2">
        {atHome ? (
          <Link to="/dashboard" className="flex min-h-11 items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <TheralinkLogo size="sm" />
            <span className="font-display text-[22px] text-foreground">{t('adminHeader.brand')}</span>
          </Link>
        ) : (
          <Button variant="ghost" size="icon" className="-ml-2.5 h-11 w-11 rounded-full" aria-label={t('adminHeader.back', 'Back')} onClick={() => { runBackOverride(); }}>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Button>
        )}
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" onClick={onSearch} aria-label={t('common:dashboardHeader.searchOpen', 'Search')}>
            <Search className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" className="-mr-2.5 h-11 w-11 rounded-full" onClick={onRefresh} disabled={loading} aria-label={t('adminHeader.refreshAriaLabel')}>
            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </header>
  );
}
