import river from '@/assets/auth-misty-river.webp';
import { CodeEntry } from './CodeEntry';

/**
 * Full-screen lock shown whenever a signed-in session still owes a two-step
 * code. Nothing else in the app renders until the code is accepted,
 * so it offers no links into the app.
 */
export function MfaGate({ onVerify, onSignOut, onWriteToUs }: {
  onVerify: (code: string) => Promise<{ error: Error | null }>;
  onSignOut: () => void;
  onWriteToUs: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col bg-background lg:flex-row">
      <div className="h-[210px] shrink-0 overflow-hidden lg:h-auto lg:w-1/2">
        <img src={river} alt="" width={900} height={1588} className="h-full w-full object-cover lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2" />
      </div>
      <div className="relative z-10 -mt-8 flex flex-1 flex-col items-center rounded-t-[28px] bg-background px-6 pb-10 pt-8 lg:mt-0 lg:justify-center lg:rounded-none lg:p-12">
        <CodeEntry onVerify={onVerify} onSignOut={onSignOut} onWriteToUs={onWriteToUs} />
      </div>
    </main>
  );
}
