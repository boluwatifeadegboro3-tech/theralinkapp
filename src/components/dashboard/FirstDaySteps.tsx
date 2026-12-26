import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useSay } from '@/i18n/plain';

export interface FirstDayStepsProps {
  checkedIn: boolean;
  /** Opens the first step made for them; undefined while it is still being made. */
  onFirstStep?: () => void;
  firstStepTitle?: string;
  /** What they said they are going through, as [id, label], to choose the read. */
  areas: [string, string][];
}

/**
 * The first day after sign-up: three things in order, only the current one
 * has a button. Ends once the first step is done.
 */
export function FirstDaySteps({ checkedIn, onFirstStep, firstStepTitle, areas }: FirstDayStepsProps) {
  const say = useSay();
  const [read, setRead] = useState<{ id: string; title: string } | null>(null);
  const areaKey = areas.map(([id]) => id).join();

  // Choosing the read needs the whole Library list, so it loads after Home shows.
  useEffect(() => {
    let active = true;
    import('@/lib/libraryPicks').then(({ pickLibraryReads }) => {
      const [first] = pickLibraryReads({ chosen: areas, momentCounts: {}, reasons: { chose: (l) => l, choseGeneric: '', moments: '' } });
      if (active && first) setRead({ id: first.guide.id, title: first.guide.title });
    }).catch(() => { /* the row still opens the Library */ });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- areaKey stands for areas
  }, [areaKey]);

  const button = 'mt-5 flex min-h-[54px] w-full items-center justify-center rounded-full bg-white px-6 text-[16px] font-semibold text-forest hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest';
  const items = [
    { title: say('Say how you are today'), hint: say('A few words. About 2 minutes.') },
    { title: say('Try your first step'), hint: checkedIn && firstStepTitle ? firstStepTitle : say('Something small, chosen for you.') },
    { title: say("Understand what's going on"), hint: read?.title ?? say('A short read, chosen for you.') },
  ];
  const current = checkedIn ? 1 : 0;

  return (
    <ol className="grid gap-1">
      {items.map((item, i) => {
        const now = i === current;
        const isDone = i < current;
        const text = (
          <span className="min-w-0 flex-1">
            <span className={`block font-display leading-tight ${now ? 'text-[23px]' : isDone ? 'text-[19px] text-muted-foreground' : 'text-[20px] text-foreground'}`}>{item.title}</span>
            {!isDone && <span className={`mt-1.5 block text-[15px] leading-snug ${now ? 'text-white/90' : 'text-muted-foreground'}`}>{item.hint}</span>}
            {isDone && <span className="sr-only">{say('Done')}</span>}
          </span>
        );
        const mark = (
          <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-[16px] ${now ? 'bg-white text-forest' : isDone ? 'bg-forest text-white' : 'border border-forest/35 text-forest'}`}>
            {isDone ? <Check className="h-4 w-4" /> : i + 1}
          </span>
        );
        if (now) {
          return (
            <li key={i} aria-current="step" className="rounded-[28px] bg-forest p-6 text-white">
              <div className="flex gap-4">{mark}{text}</div>
              {i === 0
                ? <Link to="/check-in" className={button}>{say('Start')}</Link>
                : <button type="button" className={button} disabled={!onFirstStep} onClick={onFirstStep}>{onFirstStep ? say('Start') : say('Getting your step ready')}</button>}
            </li>
          );
        }
        return (
          <li key={i} className="border-b border-border/70 last:border-0">
            {i === 2
              ? <Link to={read ? `/library/${read.id}` : '/library'} className="flex gap-4 rounded-2xl px-6 py-5 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{mark}{text}</Link>
              : <div className="flex gap-4 px-6 py-5">{mark}{text}</div>}
          </li>
        );
      })}
    </ol>
  );
}
