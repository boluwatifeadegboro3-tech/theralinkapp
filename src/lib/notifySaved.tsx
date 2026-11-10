import { toast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import i18n from '@/i18n';

export const SAVED_NAV_EVENT = 'theralink:navigate';

/**
 * Tells the person exactly where a Toolkit save went, with a tap-through
 * link. Navigation goes through a window event so tools don't each need the
 * router; RootLayout listens and calls navigate().
 */
export function notifySaved(title?: string, route = '/saved') {
  const t = i18n.t.bind(i18n);
  const openLabel = t('tools:savedNotice.open', 'Open');
  toast({
    title: title || t('tools:savedNotice.title', 'Saved'),
    description: t('tools:savedNotice.where', 'Saved to Your saved work.'),
    duration: 6000,
    action: (
      <ToastAction
        altText={openLabel}
        onClick={() => window.dispatchEvent(new CustomEvent(SAVED_NAV_EVENT, { detail: route }))}
      >
        {openLabel}
      </ToastAction>
    ),
  });
}
