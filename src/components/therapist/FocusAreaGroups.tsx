import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';
import { FOCUS_AREAS, FOCUS_AREA_GROUPS } from '@/lib/therapistFocusAreas';

/** What a therapist helps with: six rows that open one at a time, each showing what is chosen in it. */
export function FocusAreaGroups({ value, onChange, addPlaceholder }: {
  value: string[];
  onChange: (next: string[]) => void;
  addPlaceholder: string;
}) {
  const say = useSay();
  const id = useId();
  const [open, setOpen] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const own = value.filter((v) => !FOCUS_AREAS.includes(v));
  const toggle = (area: string) => onChange(value.includes(area) ? value.filter((v) => v !== area) : [...value, area]);
  const addOwn = () => {
    const words = typed.trim().slice(0, 60);
    if (!words) return;
    if (!value.includes(words)) onChange([...value, words]);
    setTyped('');
  };
  const rows = [
    ...FOCUS_AREA_GROUPS.map((g) => ({ key: g.name, name: say(g.name), areas: g.areas, chosen: g.areas.filter((a) => value.includes(a)) })),
    { key: 'own', name: say('Something else'), areas: own, chosen: own },
  ];

  return (
    <div className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
      {rows.map((row, i) => {
        const isOpen = open === row.key;
        return (
          <div key={row.key}>
            <button
              type="button"
              id={`${id}-${i}-row`}
              aria-expanded={isOpen}
              aria-controls={`${id}-${i}`}
              onClick={() => setOpen(isOpen ? null : row.key)}
              className="flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest"
            >
              <span className="shrink-0 text-[15px] font-semibold text-foreground">{row.name}</span>{' '}
              <span className="min-w-0 flex-1 truncate text-end text-sm text-forest">{row.chosen.map((a) => say(a)).join(', ')}</span>
              <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
            </button>
            {isOpen && (
              <div id={`${id}-${i}`} role="group" aria-labelledby={`${id}-${i}-row`} className="space-y-3 px-4 pb-4 pt-1">
                {row.areas.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {row.areas.map((area) => {
                      const on = value.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(area)}
                          className={cn(
                            'min-h-10 rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            on ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-background text-foreground hover:border-forest/40',
                          )}
                        >{say(area)}</button>
                      );
                    })}
                  </div>
                )}
                {row.key === 'own' && (
                  <div className="flex gap-2">
                    <Input
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      aria-label={addPlaceholder}
                      placeholder={addPlaceholder}
                      maxLength={60}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } }}
                    />
                    <Button type="button" variant="outline" onClick={addOwn} disabled={!typed.trim()}>{say('Add')}</Button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
