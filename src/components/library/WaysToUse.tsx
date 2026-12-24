import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Hand, MessageCircle } from 'lucide-react';
import { useSay } from '@/i18n/plain';

const WAYS = [
  { label: 'Read', hint: 'Short guides below', to: '#library-reads', Icon: BookOpen },
  { label: 'Listen', hint: 'Any guide, read aloud', to: '#library-reads', Icon: Headphones },
  { label: 'Do', hint: 'Exercises in Toolkit', to: '/toolkit', Icon: Hand },
  { label: 'Talk', hint: 'Talk it through with Thera', to: '/thera', Icon: MessageCircle },
] as const;

/** Four ways into the same topics: read, listen, practise or talk. */
export function WaysToUse() {
  const say = useSay();
  return (
    <nav aria-label={say('Ways to use the Library')}>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {WAYS.map(({ label, hint, to, Icon }) => (
          <li key={label}>
            {to.startsWith('#') ? (
              <a href={to} className="flex h-full items-start gap-3 rounded-2xl border border-card-border/70 bg-card p-3.5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span><span className="block text-sm font-medium text-foreground">{say(label)}</span><span className="block text-xs text-muted-foreground leading-snug">{say(hint)}</span></span>
              </a>
            ) : (
              <Link to={to} className="flex h-full items-start gap-3 rounded-2xl border border-card-border/70 bg-card p-3.5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span><span className="block text-sm font-medium text-foreground">{say(label)}</span><span className="block text-xs text-muted-foreground leading-snug">{say(hint)}</span></span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
