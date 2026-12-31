import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useSay } from '@/i18n/plain';

/** Back from a day or a part of Progress. Always rendered inside DesktopShell, which hides it where the top bar has its own. */
export function PartBack({ to }: { to: string }) {
  const say = useSay();
  return <SmartBackButton fallback={to} label="" ariaLabel={say('Back')} size="icon" className="-ms-2 h-11 w-11" />;
}
