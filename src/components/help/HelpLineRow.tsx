import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { telHref } from '@/lib/crisisDirectory';

export interface HelpLine {
  id: string;
  name: string;
  note?: string;
  call?: string | null;
  text?: string | null;
  chatUrl?: string;
  url?: string | null;
}

const MAIN = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest px-5 text-[15px] font-semibold text-forest-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
const OTHER = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-[15px] font-semibold text-foreground hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

/** One helpline: who they are, then the way to reach them as a full-size button. */
export function HelpLineRow({ line }: { line: HelpLine }) {
  const { t } = useTranslation(['support', 'help']);
  const ways = [
    line.call && { key: 'call', href: telHref(line.call), words: t('support:crisisSupport.callLine', { number: line.call }) },
    line.text && { key: 'text', href: `sms:${line.text}`, words: t('support:crisisSupport.textLine', { number: line.text }) },
    line.chatUrl && { key: 'chat', href: line.chatUrl, words: t('support:crisisSupport.chatOnline', { hostname: new URL(line.chatUrl).hostname }) },
    line.url && { key: 'site', href: line.url, words: t('help:resources.visitWebsite', 'Visit Website') },
  ].filter((w) => !!w);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4">
      <div className="min-w-[10rem] flex-1">
        <p className="text-[17px] font-semibold leading-snug text-foreground">{line.name}</p>
        {line.note && <p className="mt-0.5 text-[15px] leading-snug text-muted-foreground">{line.note}</p>}
      </div>
      {ways.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ways.map(({ key, href, words }, i) => (
            <a key={key} href={href} className={i === 0 ? MAIN : OTHER} {...(/^http/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {/^http/.test(href) && <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {words}
            </a>
          ))}
        </div>
      )}
    </li>
  );
}

export const HELP_LIST = 'divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card';
