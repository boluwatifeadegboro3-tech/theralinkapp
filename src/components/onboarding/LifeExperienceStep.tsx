import { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  LIFE_EXPERIENCE_GROUPS,
  type LifeExperienceGroup,
  type UserLifeExperience,
} from '@/lib/lifeExperiences';

interface Props {
  value: UserLifeExperience[];
  onChange: (next: UserLifeExperience[]) => void;
}

export function LifeExperienceStep({ value, onChange }: Props) {
  const byGroup = useMemo(() => {
    const map = new Map<LifeExperienceGroup, Set<string>>();
    value.forEach((v) => map.set(v.group, new Set(v.items)));
    return map;
  }, [value]);

  const toggle = (group: LifeExperienceGroup, itemId: string) => {
    const next = new Map(byGroup);
    const set = new Set(next.get(group) ?? []);
    if (set.has(itemId)) set.delete(itemId);
    else set.add(itemId);
    if (set.size === 0) next.delete(group);
    else next.set(group, set);
    onChange(
      Array.from(next.entries()).map(([g, items]) => ({
        group: g,
        items: Array.from(items),
      })),
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display font-light text-2xl text-foreground leading-tight">
          What's been{' '}
          <em className="text-gold not-italic italic">on your mind?</em>
        </h2>
        <p className="text-xs text-muted-foreground mt-2">
          Pick at least one thing that feels true right now. This shapes your daily focus, and you
          can change it any time.
        </p>
      </div>

      <div className="space-y-5 max-h-[55vh] overflow-y-auto pr-1 -mr-1">
        {LIFE_EXPERIENCE_GROUPS.map((group) => (
          <GroupBlock
            key={group.id}
            group={group}
            byGroup={byGroup}
            toggle={toggle}
          />
        ))}
      </div>
    </div>
  );
}

function GroupBlock({ group, byGroup, toggle }: any) {
  const [custom, setCustom] = useState('');
  const items = byGroup.get(group.id);
  const customItems: string[] = Array.from(items ?? []).filter((id: any) => String(id).startsWith('custom:')) as string[];
  const addCustom = () => {
    const v = custom.trim();
    if (!v) return;
    toggle(group.id, `custom:${v}`);
    setCustom('');
  };
  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-medium text-foreground">{group.title}</p>
        <p className="text-[11px] text-muted-foreground">{group.subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {group.items.map((item: any) => {
          const active = byGroup.get(group.id)?.has(item.id) ?? false;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(group.id, item.id)}
              className={cn(
                'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border-[1.5px] text-xs font-medium font-sans transition-colors',
                active
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-card-border bg-card text-foreground hover:border-primary/40',
              )}
            >
              {active && <Check className="h-3 w-3 text-primary" />}
              {item.label}
            </button>
          );
        })}
        {customItems.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => toggle(group.id, id)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border-[1.5px] border-primary bg-primary/10 text-xs font-medium text-foreground"
          >
            <Check className="h-3 w-3 text-primary" />
            {id.replace(/^custom:/, '')}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 pt-1">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value.slice(0, 200))}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
          placeholder="Add your own…"
          className="flex-1 h-9 px-3 rounded-full border-[1.5px] border-card-border bg-card text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={!custom.trim()}
          className="h-9 px-3 rounded-full border-[1.5px] border-primary/40 bg-primary/10 text-xs text-foreground inline-flex items-center gap-1 disabled:opacity-40"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </div>
    </div>
  );
}
