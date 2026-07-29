import { forwardRef } from 'react';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { WifiOff, CloudOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export const OfflineIndicator = forwardRef<HTMLDivElement>(function OfflineIndicator(_props, ref) {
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
            <span>You're offline. Some features may be limited.</span>
          </>
        ) : pendingCount > 0 ? (
          <>
            <CloudOff className="h-4 w-4" />
            <span>{pendingCount} check in(s) waiting to sync</span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-2 h-6 px-2 text-xs pointer-events-auto"
              onClick={syncPendingData}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <RefreshCw className="h-3 w-3 animate-spin" />
              ) : (
                'Sync now'
              )}
            </Button>
          </>
        ) : null}
      </div>
    </motion.div>
  );
});
