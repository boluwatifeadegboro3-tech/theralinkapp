import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import {
  LIFE_EXPERIENCE_GROUPS,
  getGroupTitle,
  getGroupSubtitle,
  getItemLabel,
  type LifeExperienceGroup,
  type LifeExperienceGroupDef,
  type UserLifeExperience,
} from '@/lib/lifeExperiences';
import { SelfHarmHelpNote } from './SelfHarmHelpNote';
import { SELF_HARM_ITEM_ID } from '@/lib/lifeExperiences';

interface Props {
  value: UserLifeExperience[];
  onChange: (next: UserLifeExperience[]) => void;
  /** Optional note per selected item, keyed like Focus Areas' context. */
  details?: Record<string, string>;
  onDetailsChange?: (next: Record<string, string>) => void;
}

export function LifeExperienceStep({ value, onChange, details = {}, onDetailsChange }: Props) {
  const { t } = useTranslation('common');
  // Only one group open at a time — opening another closes the last. A choice
  // made earlier starts open, so it is seen and can be changed.
  const [openGroup, setOpenGroup] = useState<LifeExperienceGroup | null>(() => value[0]?.group ?? null);
  // Bring an earlier choice into view inside the list, without moving the page.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const chosen = list?.querySelector('[aria-pressed="true"]');
    if (list && chosen) list.scrollTop += chosen.getBoundingClientRect().top - list.getBoundingClientRect().top - 72;
  }, []);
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
        <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
          {t('onboarding.lifeExperience.headingLead')}{' '}
          <em className="text-gold-ink not-italic italic">{t('onboarding.lifeExperience.headingEmphasis')}</em>
        </h2>
        <p className="text-xs text-muted-foreground mt-2">
          {t('onboarding.lifeExperience.subtitle')}
        </p>
      </div>

      <div ref={listRef} className="space-y-5 max-h-[55vh] overflow-y-auto pr-1 -mr-1">
        {LIFE_EXPERIENCE_GROUPS.map((group, i) => (
          <GroupBlock
            key={group.id}
            index={i}
            group={group}
            byGroup={byGroup}
            toggle={toggle}
            open={openGroup === group.id}
            onToggleOpen={() => setOpenGroup((cur) => (cur === group.id ? null : group.id))}
            details={details}
            onDetailsChange={onDetailsChange}
          />
        ))}
      </div>
      {value.some((v) => v.items.includes(SELF_HARM_ITEM_ID)) && <SelfHarmHelpNote />}
    </div>
  );
}

interface GroupBlockProps {
  group: LifeExperienceGroupDef;
  byGroup: Map<LifeExperienceGroup, Set<string>>;
  toggle: (group: LifeExperienceGroup, itemId: string) => void;
  open: boolean;
  onToggleOpen: () => void;
  details: Record<string, string>;
  onDetailsChange?: (next: Record<string, string>) => void;
  index?: number;
}

function GroupBlock({ index = 0, group, byGroup, toggle, open, onToggleOpen, details, onDetailsChange }: GroupBlockProps) {
  const { t } = useTranslation('common');
  const [custom, setCustom] = useState('');
  const items = byGroup.get(group.id);
  const customItems: string[] = Array.from(items ?? []).filter((id) => id.startsWith('custom:'));
  const addCustom = () => {
    const v = custom.trim();
    if (!v) return;
    toggle(group.id, `custom:${v}`);
    setCustom('');
  };
  return (
    <div style={{ '--i': index } as CSSProperties} className="tl-opt-in rounded-2xl border border-card-border/70 bg-card px-4">
      <button
        type="button"
        onClick={onToggleOpen}
        className="flex w-full items-center justify-between gap-3 py-4 text-left"
        aria-expanded={open}
      >
        <span>
          <span className="block text-[15px] font-medium text-foreground">{getGroupTitle(t, group.id)}</span>
          <span className="block text-[12.5px] text-muted-foreground">{getGroupSubtitle(t, group.id)}</span>
        </span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="tl-step-enter space-y-2 pb-3">
      <div className="grid grid-cols-1 gap-1.5">
        {group.items.map((item, i) => {
          const active = byGroup.get(group.id)?.has(item.id) ?? false;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(group.id, item.id)}
              style={{ '--i': i } as CSSProperties}
              className={cn(
                'tl-opt-in w-full flex items-center gap-2 text-left px-4 py-3 rounded-xl border text-sm font-medium font-sans transition-[color,background-color,border-color,transform] duration-300 active:scale-[0.99]',
                active
                  ? 'border-forest bg-forest text-forest-foreground'
                  : 'border-card-border bg-muted/40 text-foreground hover:border-forest/40',
              )}
            >
              {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              {getItemLabel(t, group.id, item.id)}
            </button>
          );
        })}
        {customItems.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={true}
            onClick={() => toggle(group.id, id)}
            className="w-full flex items-center gap-1.5 text-left px-3.5 py-2 rounded-xl border border-primary bg-primary/10 text-xs font-medium text-foreground"
          >
            <Check className="h-3 w-3 shrink-0 text-primary" />
            {id.replace(/^custom:/, '')}
          </button>
        ))}
      </div>
      {onDetailsChange && items && items.size > 0 && (
        <div className="space-y-2 pt-1">
          {Array.from(items).map((id) => {
            const label = id.startsWith('custom:') ? id.replace(/^custom:/, '') : getItemLabel(t, group.id, id);
            const key = id.startsWith('custom:') ? id.replace(/^custom:/, '') : id;
            return (
              <label key={id} className="block">
                <span className="block text-[11px] text-muted-foreground mb-1">
                  {t('onboarding.lifeExperience.detailLabel', { label, defaultValue: 'A little more about “{{label}}” (optional)' })}
                </span>
                <textarea
                  value={details[key] ?? ''}
                  onChange={(e) => onDetailsChange({ ...details, [key]: e.target.value.slice(0, 300) })}
                  rows={2}
                  placeholder={t('onboarding.lifeExperience.detailPlaceholder', 'What is happening, and when it tends to show up')}
                  className="w-full rounded-xl border border-card-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                />
              </label>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-2 pt-1 min-w-0">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value.slice(0, 200))}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
          placeholder={t('onboarding.lifeExperience.customPlaceholder')}
          className="flex-1 min-w-0 h-9 px-3 rounded-full border border-card-border bg-card text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={!custom.trim()}
          className="shrink-0 whitespace-nowrap h-9 px-3 rounded-full border border-primary/40 bg-primary/10 text-xs text-foreground inline-flex items-center gap-1 disabled:opacity-40"
        >
          <Plus className="h-3 w-3" /> {t('onboarding.lifeExperience.addButton')}
        </button>
      </div>
      </div>}
    </div>
  );
}
