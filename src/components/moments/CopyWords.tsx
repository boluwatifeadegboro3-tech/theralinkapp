import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useSay } from '@/i18n/plain';

/** Words someone can send as they are. When copying fails they can still be selected. */
export function CopyWords({ text }: { text: string }) {
  const say = useSay();
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return (
    <div className="mt-5 rounded-2xl bg-forest/[0.07] px-4 py-3.5 text-left">
      <p className="select-text text-[15px] leading-relaxed text-foreground">{text}</p>
      <button
        type="button"
        onClick={() => void copy()}
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded text-[14px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
      >
        {state === 'copied' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {state === 'copied' ? say('Copied') : say('Copy these words')}
      </button>
      <p role="status" className="text-[13px] text-muted-foreground">{state === 'failed' ? say('Copying did not work. Press and hold the words to copy them.') : ''}</p>
    </div>
  );
}
