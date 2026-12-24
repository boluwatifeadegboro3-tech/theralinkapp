import { Languages } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { retryReading } from '@/lib/readingTranslation';

/**
 * Tells the reader that a page was translated automatically, lets them see the
 * English, and always points to urgent help in the app's own checked wording.
 */
export function ReadingNotice({ className = '' }: { className?: string }) {
  const say = useSay();
  const { english, language, original, setOriginal, status } = useReading();
  if (english) return null;

  const message = original ? say('You are reading the English original.')
    : status === 'working' ? say('Translating this page. The English shows until each part is ready.')
      : status === 'signin' ? say('Part of this page is not in your language yet. Sign in and it will be translated.')
        : status === 'failed' ? say('Part of this page could not be translated right now, so it is shown in English.')
          : say('Translated automatically, so some wording may be off.');

  return (
    <aside className={`rounded-2xl border border-border/70 bg-muted/40 px-4 py-3 text-[14px] leading-6 text-muted-foreground ${className}`}>
      <p className="flex items-start gap-2.5" role="status">
        <Languages className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" /><span>{message}</span>
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 pl-[26px]">
        <Button type="button" variant="link" className="h-11 whitespace-normal px-0 text-left" onClick={() => setOriginal(!original)}>
          {original ? say('Show the translation') : say('Show the English')}
        </Button>
        {status === 'failed' && !original && (
          <Button type="button" variant="link" className="h-11 px-0" onClick={() => retryReading(language)}>{say('Try again')}</Button>
        )}
        <Link to="/get-help" className="inline-flex min-h-11 items-center font-medium text-destructive underline-offset-4 hover:underline">{say('In danger? Get urgent help')}</Link>
      </div>
    </aside>
  );
}
