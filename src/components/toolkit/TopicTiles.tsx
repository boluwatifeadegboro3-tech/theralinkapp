import { PausableLink as Link } from '@/components/layout/PausableLink';

export interface TopicItem { id: string; label: string; image: string; /** Set when the topic has its own address. */ to?: string }

const TILE = 'on-photo tap group relative flex h-[132px] w-full min-w-0 flex-col justify-end overflow-hidden rounded-[20px] bg-foreground text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-[150px]';

/** Topics as photos, two to a row on a phone. The Toolkit and the Library share them. */
export function TopicTiles({ items, onSelect, labelledBy, threeAcross = false }: { items: TopicItem[]; onSelect?: (id: string) => void; labelledBy?: string; /** At most three to a row, so six fill two rows on a computer. */ threeAcross?: boolean }) {
  return (
    <ul aria-labelledby={labelledBy} className={`grid grid-cols-2 gap-3 sm:grid-cols-3 ${threeAcross ? '' : 'lg:grid-cols-4'}`}>
      {items.map((item) => {
        const inside = (
          <>
            <img src={item.image} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
            <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/5" aria-hidden="true" />
            {/* Its own shade, so a long name is as easy to read as a short one. */}
            <span className="relative break-words bg-gradient-to-t from-foreground/55 via-foreground/55 via-75% to-transparent px-4 pt-10 pb-3.5 font-display text-[18px] leading-tight text-background">{item.label}</span>
          </>
        );
        return (
          <li key={item.id}>
            {item.to
              ? <Link to={item.to} className={TILE}>{inside}</Link>
              : <button type="button" onClick={() => onSelect?.(item.id)} className={TILE}>{inside}</button>}
          </li>
        );
      })}
    </ul>
  );
}
