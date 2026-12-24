import { BookOpen } from 'lucide-react';
import type { ChangeItem, HelpItem, JourneyItem, PatternItem } from '@/hooks/useProgressStory';
import type { ProgressStory } from '@/hooks/useProgressStory';
import { useSay } from '@/i18n/plain';

export interface WellbeingStoryInput {
  summary: string;
  checkInCount: number;
  patterns: PatternItem[];
  goingWell: PatternItem[];
  changes: ChangeItem[];
  helps: HelpItem[];
  journey: JourneyItem[];
}

export interface WellbeingStoryPart {
  id: string;
  heading: string;
  text: string;
}

/** Builds a story only from evidence already calculated by useProgressStory. */
export function buildWellbeingStory(data: WellbeingStoryInput): WellbeingStoryPart[] {
  const parts: WellbeingStoryPart[] = [];
  const namedPattern = data.patterns.find((item) => item.specific && item.count >= 2);
  if (namedPattern) {
    parts.push({
      id: 'noticed',
      heading: "What you've noticed",
      text: `${namedPattern.label} has come up ${namedPattern.count} times in this period. This may be worth noticing, without assuming why it happens.`,
    });
  }

  const change = data.changes.find((item) => item.specific && item.direction !== 'flat');
  if (change) parts.push({ id: 'changing', heading: 'What may be changing', text: change.sentence });

  const helpful = data.helps.find((item) => item.status === 'helped before' && item.occurrences > 0);
  if (helpful) parts.push({ id: 'helps', heading: 'What has helped before', text: helpful.sentence });

  const overcome = data.goingWell.find((item) => item.specific && item.count >= 2);
  if (overcome) parts.push({ id: 'strength', heading: "What you've got through", text: overcome.why });

  const activityCount = data.journey.filter((entry) => entry.kind === 'action').length;
  if (activityCount > 0) {
    parts.push({
      id: 'steps',
      heading: "Steps you've taken",
      text: `You completed ${activityCount} ${activityCount === 1 ? 'activity' : 'activities'} in this period. That records your effort, not a judgement about progress.`,
    });
  }

  return parts.slice(0, 4);
}

export function WellbeingStory({ data }: { data: ProgressStory }) {
  const say = useSay();
  const parts = buildWellbeingStory(data);
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6" aria-labelledby="wellbeing-story-heading">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
        <div>
          <h2 id="wellbeing-story-heading" className="font-display text-xl text-foreground">{say('Your wellbeing story')}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{say('A look back at what you saved, not a psychological conclusion.')}</p>
        </div>
      </div>
      <p className="mt-5 text-base leading-7 text-foreground">{data.summary}</p>
      {parts.length > 0 ? (
        <dl className="mt-5 space-y-4 border-t border-border pt-5">
          {parts.map((part) => (
            <div key={part.id}>
              <dt className="text-sm font-semibold text-foreground">{part.heading}</dt>
              <dd className="mt-1 text-sm leading-6 text-muted-foreground">{part.text}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-5 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
          {data.checkInCount > 0
            ? say('There is not enough repeated evidence for a pattern yet. Your entries are still here, and nothing has been guessed.')
            : say('Save a few moments or check-ins and your story will grow from those real entries.')}
        </p>
      )}
    </section>
  );
}
