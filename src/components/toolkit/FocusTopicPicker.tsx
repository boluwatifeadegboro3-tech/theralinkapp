import { useState } from 'react';
import { TopicPicker, type TopicPickerItem } from '@/components/layout/TopicPicker';
import { useSay } from '@/i18n/plain';

/** Topic circles that open on the ones fitting someone's focus areas, with every other topic one tap away. */
export function FocusTopicPicker({ items, focusTopics, selected, onSelect, label }: {
  items: TopicPickerItem[];
  focusTopics: string[];
  selected: string;
  onSelect: (id: string) => void;
  label: string;
}) {
  const say = useSay();
  const [asked, setAsked] = useState(false);
  const focused = focusTopics.map((id) => items.find((i) => i.id === id)).filter((i): i is TopicPickerItem => Boolean(i));
  if (!focused.length) return <TopicPicker label={label} items={items} selected={selected} onSelect={onSelect} twoRows />;

  // A topic opened from elsewhere is never hidden behind the short list.
  const all = asked || (selected !== '' && !focusTopics.includes(selected));
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-foreground">{all ? say('All topics') : say('For your focus')}</h3>
        <button
          type="button"
          onClick={() => {
            if (all && !focusTopics.includes(selected)) onSelect(focused[0].id);
            setAsked(!all);
          }}
          className="min-h-11 text-sm font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {all ? say('For your focus') : say('All topics')}
        </button>
      </div>
      <TopicPicker label={label} items={all ? items : focused} selected={selected} onSelect={onSelect} twoRows={all || focused.length > 4} />
    </div>
  );
}
