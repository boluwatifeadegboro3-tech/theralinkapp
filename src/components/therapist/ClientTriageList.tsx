import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { useSay } from '@/i18n/plain';
import { needsYouLine, peopleWhoNeedYou } from '@/lib/needsYou';
import type { Client } from './types';

const SHOWN_FIRST = 5;

interface ClientTriageListProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

/** "Needs you" on Home: who is waiting for the therapist, and for what. */
export function ClientTriageList({ clients, onSelectClient }: ClientTriageListProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const [expanded, setExpanded] = useState(false);
  const people = useMemo(() => peopleWhoNeedYou(clients), [clients]);

  if (people.length === 0) return null;

  return (
    <section aria-labelledby="needs-you">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="needs-you" className="font-display text-[23px] leading-tight text-foreground">{say('Needs you')}</h2>
        {people.length > SHOWN_FIRST && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="min-h-11 text-[13.5px] font-semibold text-forest"
          >
            {expanded ? t('clientTriageList.showLess') : t('clientTriageList.moreCount', { count: people.length - SHOWN_FIRST })}
          </button>
        )}
      </div>

      <div className="divide-y divide-border/60 overflow-hidden rounded-[20px] border border-card-border bg-card">
        {(expanded ? people : people.slice(0, SHOWN_FIRST)).map(({ client, reason }) => {
          const name = client.profile.nickname || t('clientTriageList.clientFallback');
          return (
            <button
              key={client.id}
              type="button"
              onClick={() => onSelectClient(client)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-start transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[15px] font-semibold text-primary">
                {name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold text-foreground">{name}</span>
                <span className={`mt-0.5 block text-sm ${reason.kind === 'safety' ? 'font-semibold text-destructive' : 'text-muted-foreground'}`}>
                  {needsYouLine(reason, say, t('clientTriageList.tagSafety', 'Safety flag'))}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
