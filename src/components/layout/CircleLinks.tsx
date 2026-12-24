import { Link } from 'react-router-dom';

export interface CircleLinkItem {
  to: string;
  label: string;
  /** A short line under the label, such as "Exercise" or "4 min". */
  sub?: string;
  image: string;
}

/**
 * A row of round photo links that scrolls sideways on phones. Used for
 * "Picked for you" and for the small "Try this now" and "Related reads"
 * rows at the end of a read or lesson.
 */
export function CircleLinks({ items, label, size = 'md' }: { items: CircleLinkItem[]; label: string; size?: 'sm' | 'md' }) {
  const ring = size === 'sm' ? 'h-16 w-16' : 'h-[76px] w-[76px]';
  const width = size === 'sm' ? 'w-[78px]' : 'w-[88px]';
  return (
    <ul aria-label={label} className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
      {items.map((item) => (
        <li key={item.to} className={`${width} shrink-0`}>
          <Link
            to={item.to}
            className="group flex flex-col items-center gap-1.5 rounded-2xl pt-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className={`block ${ring} overflow-hidden rounded-full border-2 border-card shadow-[0_1px_4px_rgba(0,0,0,0.12)] transition-transform group-hover:scale-[1.03] motion-reduce:transform-none`}>
              <img src={item.image} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </span>
            <span className="line-clamp-3 text-[12.5px] font-medium leading-tight text-foreground">{item.label}</span>
            {item.sub && <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-sage">{item.sub}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
