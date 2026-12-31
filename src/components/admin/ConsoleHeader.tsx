import { RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';

/** Back and refresh, for the one-page consoles (moderator and founder). */
export function ConsoleHeader({ loading, onRefresh, wide }: { loading: boolean; onRefresh: () => void; wide?: boolean }) {
  const { t } = useTranslation(['admin', 'common']);
  return (
    <header className="sticky top-0 z-40 bg-background/95 px-5 backdrop-blur-sm">
      <div className={`mx-auto flex min-h-16 w-full max-w-2xl items-center justify-between py-2 ${wide ? 'lg:max-w-6xl' : ''}`}>
        <SmartBackButton label="" ariaLabel={t('common:actions.back')} size="icon" className="-ml-2.5 h-11 w-11 rounded-full" iconClassName="h-5 w-5" />
        <Button variant="ghost" size="icon" className="-mr-2.5 h-11 w-11 rounded-full" onClick={onRefresh} disabled={loading} aria-label={t('adminHeader.refreshAriaLabel')}>
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}

export function ConsoleTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-[32px] leading-tight text-foreground">{title}</h1>
      {sub && <p className="mt-2 text-[16px] text-muted-foreground">{sub}</p>}
    </div>
  );
}
