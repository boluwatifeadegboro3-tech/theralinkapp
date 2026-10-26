import { BrandLoader } from '@/components/BrandLoader';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { WifiOff, CloudOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export const OfflineIndicator = forwardRef<HTMLDivElement>(function OfflineIndicator(_props, ref) {
  const { t } = useTranslation('common');
  const { isOnline, isSyncing, pendingCount, syncPendingData } = useOfflineSync();

  // Don't show anything if online and no pending items
  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      role="status"
      aria-live="polite"
      className={`fixed top-16 left-0 right-0 z-50 px-4 py-2 text-center text-sm pointer-events-none ${
        isOnline
          ? 'bg-amber-500/90 text-amber-950'
          : 'bg-muted text-muted-foreground'
      }`}
    >
      <div className="container mx-auto flex items-center justify-center gap-2">
        {!isOnline ? (
          <>
            <WifiOff className="h-4 w-4" />
            <span>{t('errorUi.offlineIndicator.offline')}</span>
          </>
        ) : pendingCount > 0 ? (
          <>
            <CloudOff className="h-4 w-4" />
            <span>{t('errorUi.offlineIndicator.pendingSync', { count: pendingCount })}</span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-2 h-6 px-2 text-xs pointer-events-auto"
              onClick={syncPendingData}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <BrandLoader className="h-3 w-3" />
              ) : (
                t('errorUi.offlineIndicator.syncNow')
              )}
            </Button>
          </>
        ) : null}
      </div>
    </motion.div>
  );
});
