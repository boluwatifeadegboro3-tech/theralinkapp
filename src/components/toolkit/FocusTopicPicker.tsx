import { useSay } from '@/i18n/plain';

export interface TopicItem { id: string; label: string; image: string }

/**
 * Topics as photos, each opening its own page. Shows the ones fitting someone's
 * focus areas first, with every other topic one tap away.
 */
export function FocusTopicPicker({ items, focusTopics, showAll, onShowAll, onSelect }: {
  items: TopicItem[];
  focusTopics: string[];
  /** Kept by the page, so coming back from a topic returns to the same list. */
  showAll: boolean;
  onShowAll: (all: boolean) => void;
  onSelect: (id: string) => void;
}) {
  const say = useSay();
  const focused = focusTopics.map((id) => items.find((i) => i.id === id)).filter((i): i is TopicItem => Boolean(i));
  const all = showAll || !focused.length;
  return (
    <section aria-labelledby="toolkit-topics">
      <div className="mb-2 flex min-h-11 items-center justify-between gap-3 px-1">
        <h3 id="toolkit-topics" className="font-display text-[21px] leading-tight text-foreground">{all ? say('All topics') : say('For your focus')}</h3>
        {focused.length > 0 && (
          <button
            type="button"
            onClick={() => onShowAll(!all)}
            className="min-h-11 shrink-0 rounded-lg px-1 text-[15px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {all ? say('For your focus') : say('All topics')}
          </button>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {(all ? items : focused).map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              className="on-photo tap group relative flex h-[132px] w-full min-w-0 flex-col justify-end overflow-hidden rounded-[20px] bg-foreground text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-[150px]"
            >
              <img src={item.image} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/5" aria-hidden="true" />
              <span className="relative px-4 pb-3.5 font-display text-[18px] leading-tight text-background">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
