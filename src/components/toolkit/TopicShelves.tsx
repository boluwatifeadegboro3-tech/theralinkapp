import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import anxietyPhoto from '@/assets/topic-anxiety.webp';
import sleepPhoto from '@/assets/topic-sleep.webp';
import lowPhoto from '@/assets/topic-low-mood.webp';
import burnoutPhoto from '@/assets/topic-burnout.webp';
import griefPhoto from '@/assets/topic-grief.webp';
import overthinkingPhoto from '@/assets/topic-overthinking.webp';
import groundingPhoto from '@/assets/topic-grounding.webp';
import { ArrowRight, Play } from 'lucide-react';
import { useToolIndex } from '@/components/tools/useToolSections';
import { cn } from '@/lib/utils';

/** Curated topic shelves: each pairs a Right Now moment with the exercises that fit it. */
export const TOPICS: { id: string; moment: string; tools: string[] }[] = [
  { id: 'anxiety', moment: '/moments/anxious', tools: ['breathing', 'worry-tree', 'anxiety-cycle', 'exposure-ladder'] },
  { id: 'low', moment: '/moments/low', tools: ['behaviour-log', 'joy-menu', 'micro-goals', 'values-compass'] },
  { id: 'overthinking', moment: '/moments/overthinking', tools: ['rumination-timer', 'worry-time', 'leaves-stream', 'thought-challenge'] },
  { id: 'grounding', moment: '/moments/ground', tools: ['grounding', 'safe-place', 'window-of-tolerance', 'vagus-reset'] },
  { id: 'grief', moment: '/moments/grief', tools: ['self-soothing', 'safe-place', 'weekly-reflection'] },
  { id: 'sleep', moment: '/moments/cant-sleep', tools: ['sleep-wind-down', 'breathing', 'worry-time'] },
  { id: 'burnout', moment: '/moments/overwhelmed', tools: ['burnout-check', 'energy-audit', 'boundary-builder', 'task-deescalator'] },
];

const TOPIC_ART: Record<string, { photo: string; description: string }> = {
  anxiety: { photo: anxietyPhoto, description: 'Tools to feel calmer and more in control.' },
  sleep: { photo: sleepPhoto, description: 'Guided practices for better rest.' },
  low: { photo: lowPhoto, description: 'Gentle support when your mood is low.' },
  burnout: { photo: burnoutPhoto, description: 'Rebalance and reconnect with what matters.' },
  grief: { photo: griefPhoto, description: 'A compassionate space to process and heal.' },
  overthinking: { photo: overthinkingPhoto, description: 'Make room between you and your thoughts.' },
  grounding: { photo: groundingPhoto, description: 'Reconnect with the here and now.' },
};
const CARD_ORDER = ['anxiety', 'sleep', 'low', 'burnout', 'grief', 'overthinking', 'grounding'];

export function TopicShelves({ onOpenTool }: { onOpenTool: (id: string) => void }) {
  const { t } = useTranslation('tools');
  const index = useToolIndex();
  const byId = useMemo(() => new Map(index.map((i) => [i.id, i])), [index]);
  const [active, setActive] = useState<string | null>(null);
  const topic = TOPICS.find((tp) => tp.id === active);

  return (
    <section className="mt-8" aria-labelledby="toolkit-topics">
      <h2 id="toolkit-topics" className="sr-only">{t('toolkitTopics.heading')}</h2>
      <p className="sr-only">{t('toolkitTopics.intro')}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={active === null} onClick={() => setActive(null)} className={cn('min-h-11 rounded-full border px-5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2', active === null ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-foreground')}>
          {t('toolkitTopics.all', 'All')}
        </button>
        {TOPICS.map((tp) => (
          <button
            key={tp.id}
            type="button"
            aria-pressed={active === tp.id}
            onClick={() => setActive(active === tp.id ? null : tp.id)}
            className={cn(
              'min-h-11 rounded-full border px-4 py-2 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2',
              active === tp.id ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-foreground hover:border-primary/50',
            )}
          >
            {t(`toolkitTopics.topics.${tp.id}`)}
          </button>
        ))}
      </div>
      <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3" aria-label={t('toolkitTopics.cardsLabel', 'Explore topics')}>
        {CARD_ORDER.filter((id) => active === null || id === active).map((id) => {
          const tp = TOPICS.find((item) => item.id === id)!;
          const art = TOPIC_ART[id];
          return (
            <button key={id} type="button" aria-expanded={active === id} aria-controls="toolkit-topic-detail" onClick={() => setActive(id)} className="relative isolate flex min-h-80 w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl p-5 text-left text-forest-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 sm:w-[calc((100%-2rem)/3)] xl:w-[calc((100%-4rem)/5)]">
              <img src={art.photo} width={768} height={864} loading="lazy" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-forest/65 via-forest/30 to-forest/85" />
              <span className="font-display text-[26px] leading-[1.1]">{t(`toolkitTopics.topics.${id}`)}</span>
              <span className="mt-3 max-w-44 text-sm leading-6">{t(`toolkitTopics.descriptions.${id}`, art.description)}</span>
              <span className="mt-auto inline-flex w-fit items-center gap-2 rounded-full border border-cream/60 bg-forest/40 px-3 py-1.5 text-xs"><Play className="h-3 w-3" aria-hidden="true" />{t('toolkitTopics.explore', 'Explore tools')}</span>
            </button>
          );
        })}
      </div>
      {topic && (
        <div id="toolkit-topic-detail" className="mt-4 max-w-xl rounded-2xl border border-border/60 bg-card p-4 animate-in fade-in-0 duration-300 motion-reduce:animate-none">
          <Link
            to={topic.moment}
            className="flex items-center justify-between rounded-lg bg-primary/[0.06] px-3 py-2.5 text-sm font-medium text-foreground hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('toolkitTopics.startNow')}
            <ArrowRight className="h-4 w-4 text-primary" aria-hidden />
          </Link>
          <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">{t('toolkitTopics.alsoHelps')}</p>
          <ul className="mt-2 divide-y divide-border/50">
            {topic.tools.filter((id) => byId.has(id)).map((id) => {
              const item = byId.get(id)!;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onOpenTool(id)}
                    className="flex w-full items-start justify-between gap-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <span>
                      <span className="block text-sm text-foreground">{item.title}</span>
                      <span className="block text-xs leading-5 text-muted-foreground">{item.detail}</span>
                    </span>
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
