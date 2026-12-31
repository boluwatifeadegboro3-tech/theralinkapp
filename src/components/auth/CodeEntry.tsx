import { useId, useRef, useState } from 'react';
import { BrandLoader } from '@/components/BrandLoader';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';

/** The two-step code: six boxes over one real input, so typing, pasting and phone autofill all work. */
export function CodeEntry({ onVerify, onWriteToUs, onSignOut }: {
  onVerify: (code: string) => Promise<{ error: Error | null }>;
  /** Leaves the code screen for the contact page. */
  onWriteToUs: () => void;
  onSignOut?: () => void;
}) {
  const say = useSay();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helping, setHelping] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!/^\d{6}$/.test(code)) { setError(say('Enter the 6-digit code from your authenticator app.')); input.current?.focus(); return; }
    setBusy(true);
    setError(null);
    const { error: refused } = await onVerify(code);
    setBusy(false);
    if (refused) {
      setError(say('That code was not accepted. Check your authenticator app and try again.'));
      setCode('');
      input.current?.focus();
    }
  };

  const link = 'min-h-11 rounded-lg px-2 text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-md">
      <h1 className="font-display text-[32px] leading-[1.16] text-foreground md:text-[38px]">{say('Enter your code')}</h1>
      <p id={`${id}-where`} className="mt-2.5 text-[17px] leading-relaxed text-muted-foreground">{say('It is in your authenticator app.')}</p>

      <label htmlFor={id} className="sr-only">{say('Verification code')}</label>
      {/* Codes read left to right in every language. */}
      <div dir="ltr" className="relative mt-6">
        <div aria-hidden="true" className="flex gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className={cn(
                'grid h-[58px] min-w-0 flex-1 place-items-center rounded-[14px] border bg-card font-display text-[25px] text-foreground',
                error ? 'border-destructive' : 'border-foreground/45',
                focused && i === Math.min(code.length, 5) && 'border-forest ring-1 ring-forest dark:border-foreground dark:ring-foreground',
              )}
            >
              {code[i] ?? ''}
            </span>
          ))}
        </div>
        <input
          ref={input}
          id={id}
          inputMode="numeric"
          autoComplete="one-time-code"
          // eslint-disable-next-line jsx-a11y/no-autofocus -- the code is the only thing to do here
          autoFocus
          value={code}
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(null); }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={!!error}
          aria-describedby={`${id}-where${error ? ` ${id}-error` : ''}`}
          className="absolute inset-0 h-full w-full cursor-text border-0 bg-transparent text-[16px] text-transparent caret-transparent opacity-0 outline-none"
        />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-3 text-[15px] text-destructive">{error}</p>}

      <button type="submit" disabled={busy} className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-forest px-6 py-3 text-[17px] font-semibold text-forest-foreground hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
        {busy ? <><BrandLoader className="h-5 w-5 animate-spin" /><span className="sr-only">{say('Continue')}</span></> : say('Continue')}
      </button>

      <div className="mt-4 text-center">
        <button type="button" aria-expanded={helping} aria-controls={`${id}-help`} onClick={() => setHelping((on) => !on)} className={`${link} font-semibold text-forest hover:underline dark:text-foreground`}>
          {say("Can't get your code?")}
        </button>
        <div id={`${id}-help`} hidden={!helping} className="mt-1 rounded-[18px] border border-border bg-card px-5 pb-2 pt-4">
          <p className="text-[16px] leading-relaxed text-muted-foreground">{say('If you lost your phone or deleted the app, write to us. We will check it is you, then help you back in.')}</p>
          <button type="button" onClick={onWriteToUs} className={`${link} mt-1 font-semibold text-forest hover:underline dark:text-foreground`}>{say('Write to us')}</button>
        </div>
      </div>
      {onSignOut && <div className="mt-1 text-center"><button type="button" onClick={onSignOut} className={`${link} text-muted-foreground hover:underline`}>{say('Sign out')}</button></div>}
    </form>
  );
}
