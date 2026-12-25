import { cn } from '@/lib/utils';

export interface TopicPickerItem {
  id: string;
  label: string;
  image: string;
}

/**
 * Round topic photos in a row, like the focus-area picker: the chosen topic
 * is ringed and its contents show underneath. Scrolls sideways on phones.
 */
export function TopicPicker({ items, selected, onSelect, label, twoRows = false }: { items: TopicPickerItem[]; selected: string; onSelect: (id: string) => void; label: string; /** Long lists: two rows that scroll sideways on phones. */ twoRows?: boolean }) {
  return (
    <div role="group" aria-label={label} className={cn('-mx-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden', twoRows ? 'grid grid-flow-col grid-rows-2 gap-x-3.5 gap-y-3 [grid-auto-columns:78px] sm:flex sm:flex-wrap sm:gap-3.5' : 'flex gap-3.5 sm:flex-wrap')}>
      {items.map((item) => {
        const on = item.id === selected;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(item.id)}
            className="group flex w-[78px] shrink-0 flex-col items-center gap-2 rounded-2xl pt-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className={cn('block h-[70px] w-[70px] overflow-hidden rounded-full border-[3px] transition-colors', on ? 'border-forest' : 'border-transparent group-hover:border-forest/30')}>
              <img src={item.image} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </span>
            <span className={cn('text-[12px] leading-tight', on ? 'font-bold text-foreground' : 'font-medium text-muted-foreground')}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
