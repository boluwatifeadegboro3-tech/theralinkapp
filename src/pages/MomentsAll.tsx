import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Plus } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Every Moment in one place. Home shows the four that fit this person best. */
export default function MomentsAll() {
  const { t } = useTranslation('dashboard');
  usePageMeta({ title: 'Moments | Theralink', description: 'Short guided help for common hard moments.' });
  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <SmartBackButton
            label={t('momentsAll.back', 'Home')}
            className="mb-4 h-auto gap-1.5 px-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
            iconClassName="mr-0"
          />
          <h1 className="font-display text-3xl text-foreground">{t('momentsAll.title', 'Moments')}</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {t('momentsAll.subtitle', "Short guided help for common hard moments. You're not alone in any of them.")}
          </p>
          <Link
            to="/moments/capture"
            className="group mt-5 flex min-h-16 items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Plus className="h-4 w-4" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-foreground">{t('momentsAll.captureTitle', 'Capture a moment')}</span>
              <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{t('momentsAll.captureBody', "A feeling, something that happened, a thought, or something you're proud of.")}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
          <div className="mt-6"><MomentsGrid hideHeader compact /></div>
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
