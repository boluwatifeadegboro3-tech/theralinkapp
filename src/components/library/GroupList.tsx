import { ChevronRight } from 'lucide-react';
import { PausableLink as Link } from '@/components/layout/PausableLink';

export interface GroupRow { id: string; to: string; title: string; examples: string; image?: string }

/** The six groups as a short list: a photo, a name and what is inside. Topics and courses share it. */
export function GroupList({ rows, labelledBy }: { rows: GroupRow[]; labelledBy: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="mt-2 divide-y divide-border px-1">
      {rows.map((row) => (
        <li key={row.id}>
          <Link to={row.to} className="flex min-h-[94px] items-center gap-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img src={row.image} alt="" width={62} height={62} decoding="async" className="h-[62px] w-[62px] shrink-0 rounded-[18px] object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block text-[18px] font-semibold leading-snug text-foreground">{row.title}</span>
              <span className="mt-0.5 block text-[14px] leading-snug text-muted-foreground">{row.examples}</span>
            </span>
            <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
