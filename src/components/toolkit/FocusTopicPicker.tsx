import { useSay } from '@/i18n/plain';
import { TopicTiles, type TopicItem } from './TopicTiles';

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
      <TopicTiles items={all ? items : focused} onSelect={onSelect} />
    </section>
  );
}
