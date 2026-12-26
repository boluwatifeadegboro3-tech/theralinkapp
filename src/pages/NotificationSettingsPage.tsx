import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { NotificationChoices } from '@/components/settings/NotificationChoices';

export default function NotificationSettingsPage() {
  const { t } = useTranslation('settings');
  usePageMeta({ title: t('notificationSettingsPage.pageTitle'), description: t('notificationSettingsPage.pageDescription') });
  const { userRole } = useAuth();
  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <DesktopShell>
        <main className="px-5 py-5">
          <div>
            {/* Two levels in: wide-screen frames stretch a main's first level edge to edge. */}
            <div className="mx-auto w-full max-w-xl">
              <SmartBackButton fallback="/settings" label="" ariaLabel={t('common:actions.back')} size="icon" className="-ml-2 h-11 w-11 rounded-full" />
              <h1 className="mb-7 mt-3 font-display text-[34px] font-normal leading-tight text-foreground">{t('notifications.title')}</h1>
              <NotificationChoices showCheckIn={userRole !== 'therapist' && userRole !== 'admin'} />
            </div>
          </div>
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
