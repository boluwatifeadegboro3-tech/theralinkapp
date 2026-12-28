import { toast } from '@/hooks/use-toast';
import i18n from '@/i18n';
import { markToolWorkSaved } from '@/lib/toolWorkSaved';

export const SAVED_NAV_EVENT = 'theralink:navigate';

/**
 * Tells the person exactly where a Toolkit save went, with a tap-through
 * link. Navigation goes through a window event so tools don't each need the
 * router; RootLayout listens and calls navigate().
 *
 * `ToastAction` is imported dynamically: this module's `SAVED_NAV_EVENT` is
 * imported statically from App.tsx (RootLayout's navigate listener), so a
 * static import of the action button here would drag the Radix toast
 * primitives it depends on into the main entry chunk instead of staying
 * behind the normal lazy-loaded screens.
 */
export function notifySaved(title?: string, route = '/history?tab=saved') {
  markToolWorkSaved();
  const t = i18n.t.bind(i18n);
  const openLabel = t('tools:savedNotice.open', 'Open');
  import('@/components/ui/toast').then(({ ToastAction }) => {
    toast({
      title: title || t('tools:savedNotice.title', 'Saved'),
      description: t('You will find it in History.', { ns: 'plain', keySeparator: false, nsSeparator: false }),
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
  });
}
