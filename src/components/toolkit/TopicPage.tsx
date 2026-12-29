import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PhotoHeader } from '@/components/layout/PhotoHeader';

/** How many show before "See all", so a long topic never opens as a wall. */
const SHOWN = 6;

export interface TopicRow { id: string; title: string; time?: string; /** For example how often it has been practised. */ mark?: ReactNode }

/** One Toolkit topic: its photo, then a plain list of names and times. */
export function TopicPage({ image, title, subtitle, note, backLabel, onBack, rows, onOpen, showAll, onShowAll }: {
  image: string;
  title: string;
  subtitle?: string;
  /** Something people must know before choosing, such as "not a diagnosis". */
  note?: string;
  backLabel: string;
  onBack: () => void;
  rows: TopicRow[];
  onOpen: (id: string) => void;
  showAll: boolean;
  onShowAll: () => void;
}) {
  const { t } = useTranslation('tools');
  const firstNew = useRef<HTMLButtonElement>(null);
  const justAsked = useRef(false);
  // The button they pressed is gone, so keyboard users carry on at the first new line.
  useEffect(() => {
    if (!showAll || !justAsked.current) return;
    justAsked.current = false;
    firstNew.current?.focus({ preventScroll: true });
  }, [showAll]);
  const more = rows.length > SHOWN + 1 && !showAll;
  return (
    <div>
      <PhotoHeader image={image} title={title} subtitle={subtitle} back={{ label: backLabel, onClick: onBack }} />
      {note && <p className="mt-5 px-1 text-[15px] leading-relaxed text-muted-foreground">{note}</p>}
      <ul className="mt-3 divide-y divide-border px-1">
        {(more ? rows.slice(0, SHOWN) : rows).map((row, i) => (
          <li key={row.id}>
            <button
              ref={i === SHOWN ? firstNew : undefined}
              type="button"
              onClick={() => onOpen(row.id)}
              className="flex min-h-[62px] w-full items-center gap-3 py-3 text-start hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-medium leading-snug">{row.title}</span>
                {row.mark}
              </span>
              {row.time && <span className="shrink-0 text-[14px] text-muted-foreground">{row.time}</span>}
              <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {more && (
        <button
          type="button"
          onClick={() => { justAsked.current = true; onShowAll(); }}
          className="mx-auto mt-3 flex min-h-12 items-center rounded-lg px-4 text-[16px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('allToolsHub.seeAllInTopic', { defaultValue: 'See all {{count}} in this topic', count: rows.length })}
        </button>
      )}
    </div>
  );
}
