import river from '@/assets/auth-misty-river.webp';
import { Button } from '@/components/ui/button';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

/**
 * Full-screen lock while an account is closed or paused by an admin. Nothing
 * else in the app renders behind it, so it offers no links into the app:
 * writing to us and urgent help open after the session has ended.
 */
export function SuspendedGate({ isBanned, reason, suspendedUntil, onSignOut, onWriteToUs, onGetHelp }: {
  isBanned: boolean;
  reason: string | null;
  /** Only meaningful for a pause, not for a closed account. */
  suspendedUntil: string | null;
  onSignOut: () => void;
  onWriteToUs: () => void;
  onGetHelp: () => void;
}) {
  const say = useSay();
  return (
    <main className="flex min-h-screen flex-col bg-background lg:flex-row">
      <div className="h-[230px] shrink-0 overflow-hidden lg:h-auto lg:w-1/2">
        <img src={river} alt="" width={900} height={1588} className="h-full w-full object-cover lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2" />
      </div>
      <div className="flex flex-1 flex-col items-center px-6 pb-10 pt-7 lg:justify-center lg:p-12">
        <div className="w-full max-w-md">
          <h1 className="font-display text-[32px] leading-tight text-foreground">{isBanned ? say('Your account is closed') : say('Your account is paused')}</h1>
          {!isBanned && suspendedUntil && (
            <p className="mt-2.5 text-[16px] leading-relaxed text-muted-foreground">
              {say('You can come back after this time: {{date}}', { date: format(new Date(suspendedUntil), 'd MMMM, p') })}
            </p>
          )}
          {reason && (
            <div className="mt-5 rounded-[20px] border border-border bg-card px-4 py-3.5">
              <p className="text-[16px] font-semibold text-foreground">{say('Why')}</p>
              <p className="mt-0.5 break-words text-[15px] leading-relaxed text-muted-foreground">{reason}</p>
            </div>
          )}
          <p className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{say('If you think this is a mistake, write to us. A person will read it.')}</p>
          <Button type="button" className="mt-6 h-[52px] w-full rounded-full text-[16px]" onClick={onWriteToUs}>{say('Write to us')}</Button>
          <Button type="button" variant="ghost" className="mt-2 h-11 w-full rounded-full text-[16px] text-foreground" onClick={onSignOut}>{say('Sign out')}</Button>
          <button type="button" onClick={onGetHelp} className="mt-5 min-h-14 w-full border-t border-border pt-4 text-center text-[16px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
            {say('Need help now? Get urgent support')}
          </button>
        </div>
      </div>
    </main>
  );
}
