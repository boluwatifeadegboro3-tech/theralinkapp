import { Fragment, useEffect, useRef, type ReactNode, type Ref } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { PausableLink as Link } from '@/components/layout/PausableLink';

/** How many show before "See all", so a long topic never opens as a wall. */
const SHOWN = 6;

export interface TopicRow {
  id: string;
  title: string;
  time?: string;
  /** For example how often it has been practised. */
  mark?: ReactNode;
  /** Set when it has its own address; otherwise `onOpen` is called. */
  to?: string;
  /** The heading it sits under once the whole list is showing. */
  group?: string;
}

const ROW = 'flex min-h-[62px] w-full items-center gap-3 py-3 text-start hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function Row({ row, onOpen, focusRef }: { row: TopicRow; onOpen?: (id: string) => void; focusRef?: Ref<HTMLElement> }) {
  const inside = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-medium leading-snug">{row.title}</span>
        {row.mark}
      </span>
      {row.time && <span className="shrink-0 text-[14px] text-muted-foreground">{row.time}</span>}
      <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
    </>
  );
  return row.to
    ? <Link ref={focusRef as Ref<HTMLAnchorElement>} to={row.to} className={ROW}>{inside}</Link>
    : <button ref={focusRef as Ref<HTMLButtonElement>} type="button" onClick={() => onOpen?.(row.id)} className={ROW}>{inside}</button>;
}

/** One topic: its photo, then a plain list of names and times. The Toolkit and the Library share it. */
export function TopicPage({ image, title, subtitle, kicker, note, backLabel, backFallback, onBack, rows, onOpen, showAll, onShowAll }: {
  image: string;
  title: string;
  subtitle?: string;
  kicker?: string;
  /** Something people must know before choosing, such as "not a diagnosis". */
  note?: ReactNode;
  backLabel: string;
  /** Where Back goes when nothing came before this page. */
  backFallback?: string;
  onBack?: () => void;
  rows: TopicRow[];
  onOpen?: (id: string) => void;
  showAll: boolean;
  onShowAll: () => void;
}) {
  const { t } = useTranslation('tools');
  const firstNew = useRef<HTMLElement>(null);
  const justAsked = useRef(false);
  // The button they pressed is gone, so keyboard users carry on at the first new line.
  useEffect(() => {
    if (!showAll || !justAsked.current) return;
    justAsked.current = false;
    firstNew.current?.focus({ preventScroll: true });
  }, [showAll]);
  const more = rows.length > SHOWN + 1 && !showAll;
  const shown = more ? rows.slice(0, SHOWN) : rows;
  // Headings only help once the whole list is out.
  const groups = more || new Set(rows.map((x) => x.group)).size < 2 ? [undefined] : [...new Set(rows.map((x) => x.group))];
  return (
    <div>
      <PhotoHeader image={image} title={title} subtitle={subtitle} kicker={kicker} back={{ label: backLabel, fallback: backFallback, onClick: onBack }} />
      {note && <div className="mt-5 px-1 text-[15px] leading-relaxed text-muted-foreground">{note}</div>}
      {groups.map((group) => (
        <Fragment key={group ?? 'all'}>
          {group && <h2 className="mt-7 px-1 font-display text-[21px] leading-tight text-foreground">{group}</h2>}
          <ul className={`${group ? 'mt-1' : 'mt-3'} divide-y divide-border px-1`}>
            {shown.filter((x) => !group || x.group === group).map((row) => (
              <li key={row.id}><Row row={row} onOpen={onOpen} focusRef={row === rows[SHOWN] ? firstNew : undefined} /></li>
            ))}
          </ul>
        </Fragment>
      ))}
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
