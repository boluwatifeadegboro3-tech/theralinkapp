import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSay, withEmphasis } from '@/i18n/plain';
import { cn } from '@/lib/utils';
import {
  COMMON_EXPERIENCES,
  LIFE_EXPERIENCE_GROUPS,
  getGroupTitle,
  getItemLabel,
  type LifeExperienceGroup,
  type LifeExperienceGroupDef,
  type UserLifeExperience,
} from '@/lib/lifeExperiences';
import { SelfHarmHelpNote } from './SelfHarmHelpNote';
import { choiceNeedsHelp, soundsLikeDanger } from '@/lib/signUpSafety';

const COMMON_IDS = new Set(COMMON_EXPERIENCES.map((c) => c.id));

interface Props {
  value: UserLifeExperience[];
  onChange: (next: UserLifeExperience[]) => void;
}

export function LifeExperienceStep({ value, onChange }: Props) {
  const { t } = useTranslation('common');
  // Choices that are not among the common ones live under "Something else";
  // when there are any, it starts open so they are seen and can be changed.
  const elsewhere = value.flatMap((v) => v.items.filter((id) => !COMMON_IDS.has(id)).map(() => v.group));
  const [showAll, setShowAll] = useState(elsewhere.length > 0);
  // The headings open below the edge of a phone, so bring them up when tapped.
  const allRef = useRef<HTMLButtonElement>(null);
  const allByTap = useRef(false);
  useEffect(() => {
    if (showAll && allByTap.current) allRef.current?.scrollIntoView?.({ block: 'start' });
  }, [showAll]);
  // Only one group open at a time — opening another closes the last. A choice
  // made earlier starts open, so it is seen and can be changed.
  const [openGroup, setOpenGroup] = useState<LifeExperienceGroup | null>(elsewhere[0] ?? null);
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

  // Help sits beside the words that call for it; at the end when that heading is closed.
  const helpInOpenGroup = showAll && value.some((v) => v.group === openGroup && v.items.some(choiceNeedsHelp));
  const helpAtEnd = !helpInOpenGroup && value.some((v) => v.items.some(choiceNeedsHelp));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
          {t('onboarding.lifeExperience.headingLead')}{' '}
          <em className="text-gold-ink not-italic italic">{t('onboarding.lifeExperience.headingEmphasis')}</em>
        </h2>
        <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">
          {t('onboarding.lifeExperience.subtitle')}
        </p>
      </div>

      <div>
        <div className="divide-y divide-border border-b border-border">
          {COMMON_EXPERIENCES.map(({ group, id }, i) => (
            <div key={id} style={{ '--i': i } as CSSProperties} className="tl-opt-in">
              <ChoiceRow label={getItemLabel(t, group, id)} active={byGroup.get(group)?.has(id) ?? false} onClick={() => toggle(group, id)} />
            </div>
          ))}
        </div>
        <button
          ref={allRef}
          type="button"
          aria-expanded={showAll}
          aria-controls={showAll ? 'onb-all-topics' : undefined}
          onClick={() => { allByTap.current = true; setShowAll((v) => !v); }}
          className="flex min-h-[60px] w-full scroll-mt-4 items-center gap-3 py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 flex-1 text-base font-semibold text-forest dark:text-foreground">{t('onboarding.lifeExperience.somethingElse')}</span>
          {!showAll && elsewhere.length > 0 && <span className="shrink-0 text-[14px] font-semibold text-sage">{t('onboarding.lifeExperience.chosen', { number: elsewhere.length, defaultValue: 'Chosen: {{number}}' })}</span>}
          <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', showAll && 'rotate-180')} aria-hidden="true" />
        </button>
        {showAll && (
        <div id="onb-all-topics" className="tl-step-enter divide-y divide-border border-y border-border">
          {LIFE_EXPERIENCE_GROUPS.map((group, i) => (
            <GroupBlock
              key={group.id}
              index={i}
              group={group}
              byGroup={byGroup}
              toggle={toggle}
              open={openGroup === group.id}
              onToggleOpen={() => setOpenGroup((cur) => (cur === group.id ? null : group.id))}
            />
          ))}
        </div>
        )}
      </div>
      <div role="status">{helpAtEnd && <SelfHarmHelpNote />}</div>
    </div>
  );
}

/** One thing to choose: its words, and a circle that fills when chosen. */
function ChoiceRow({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="flex min-h-[52px] w-full items-center gap-3 py-2.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className={cn('min-w-0 flex-1 break-words text-[16px] leading-snug', active ? 'font-semibold text-forest dark:text-foreground' : 'text-foreground')}>{label}</span>
      <span aria-hidden="true" className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-300', active ? 'bg-forest text-forest-foreground' : 'border-[1.5px] border-muted-foreground/50')}>
        {active && <Check className="h-3.5 w-3.5" strokeWidth={2.6} />}
      </span>
    </button>
  );
}

interface GroupBlockProps {
  group: LifeExperienceGroupDef;
  byGroup: Map<LifeExperienceGroup, Set<string>>;
  toggle: (group: LifeExperienceGroup, itemId: string) => void;
  open: boolean;
  onToggleOpen: () => void;
  index?: number;
}

function GroupBlock({ index = 0, group, byGroup, toggle, open, onToggleOpen }: GroupBlockProps) {
  const { t } = useTranslation('common');
  const [custom, setCustom] = useState('');
  // The common ones are already offered above, so they are neither repeated nor counted here.
  const items = new Set(Array.from(byGroup.get(group.id) ?? []).filter((id) => !COMMON_IDS.has(id)));
  const customItems: string[] = Array.from(items).filter((id) => id.startsWith('custom:'));
  const addCustom = () => {
    const v = custom.trim();
    if (!v) return;
    toggle(group.id, `custom:${v}`);
    setCustom('');
  };
  const rows = [
    ...group.items.filter((item) => !COMMON_IDS.has(item.id)).map((item) => ({ id: item.id, label: getItemLabel(t, group.id, item.id) })),
    ...customItems.map((id) => ({ id, label: noteKey(id) })),
  ];
  // Opening one group closes another above it, so keep the one just opened in view.
  const headRef = useRef<HTMLButtonElement>(null);
  const openedByTap = useRef(false);
  useEffect(() => {
    if (open && openedByTap.current) headRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [open]);
  return (
    <div style={{ '--i': index } as CSSProperties} className="tl-opt-in">
      <button
        ref={headRef}
        type="button"
        onClick={() => { openedByTap.current = true; onToggleOpen(); }}
        className="flex min-h-[60px] w-full scroll-mt-4 items-center gap-3 py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-expanded={open}
      >
        <span className="min-w-0 flex-1 text-[17px] font-medium text-foreground">{getGroupTitle(t, group.id)}</span>
        {items.size > 0 && <span className="shrink-0 text-[14px] font-semibold text-sage">{t('onboarding.lifeExperience.chosen', { number: items.size, defaultValue: 'Chosen: {{number}}' })}</span>}
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="tl-step-enter pb-5 ps-3.5">
          <div className="divide-y divide-border/70">
            {rows.map((row) => (
              <ChoiceRow key={row.id} label={row.label} active={items.has(row.id)} onClick={() => toggle(group.id, row.id)} />
            ))}
          </div>
          <div className="mt-3 flex min-w-0 items-center gap-2">
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value.slice(0, 200))}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
              placeholder={t('onboarding.lifeExperience.customPlaceholder')}
              aria-label={t('onboarding.lifeExperience.customPlaceholder')}
              className="h-12 min-w-0 flex-1 rounded-full border border-card-border bg-card px-4 text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/60"
            />
            <button
              type="button"
              onClick={addCustom}
              disabled={!custom.trim()}
              className="inline-flex h-12 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold text-forest dark:text-foreground hover:bg-muted disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> {t('onboarding.lifeExperience.addButton')}
            </button>
          </div>
          <div role="status">
            {(soundsLikeDanger(custom) || Array.from(items).some(choiceNeedsHelp)) && <div className="mt-4"><SelfHarmHelpNote /></div>}
          </div>
        </div>
      )}
    </div>
  );
}

/** Notes are kept under the item's id, or under the person's own words. */
const noteKey = (id: string) => id.replace(/^custom:/, '');

/** Straight after choosing, on its own screen: a few words about each choice, only if they want to. */
/** Chosen areas with no words beside them yet. One that calls for human help is never held back by this. */
export const areasWithoutWords = (value: UserLifeExperience[], details: Record<string, string>): string[] =>
  value.flatMap((v) => v.items).filter((id) => !choiceNeedsHelp(id) && !details[noteKey(id)]?.trim());

export function LifeExperienceMore({ value, details, onDetailsChange, askFor = null }: {
  value: UserLifeExperience[]; details: Record<string, string>; onDetailsChange: (next: Record<string, string>) => void;
  /** Continue was tapped while this area still has no words: open its box. A new object each time. */
  askFor?: { id: string } | null;
}) {
  const { t } = useTranslation('common');
  const say = useSay();
  const chosen = value.flatMap((v) => v.items.map((id) => ({ id, label: id.startsWith('custom:') ? noteKey(id) : getItemLabel(t, v.group, id) })));
  const wrote = (id: string) => details[noteKey(id)]?.trim() ?? '';
  // One box at a time; the others wait as a line each, with what was written.
  const [openId, setOpenId] = useState<string | null>(chosen[0]?.id ?? null);
  const [asked, setAsked] = useState(askFor);
  if (asked !== askFor) { setAsked(askFor); if (askFor) setOpenId(askFor.id); }
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const openedByTap = useRef(false);
  useEffect(() => { if (openedByTap.current || askFor) boxRef.current?.focus(); }, [openId, askFor]);
  const helpFor = chosen.find(({ id }) => soundsLikeDanger(wrote(id)))?.id ?? chosen.find(({ id }) => choiceNeedsHelp(id))?.id;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[34px] leading-[1.1] tracking-tight text-foreground [&_em]:not-italic [&_em]:text-gold-ink">
          {withEmphasis(t('onboarding.lifeExperience.moreHeading', 'Tell us <em>a little more</em>'))}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{t('onboarding.lifeExperience.moreBody')}</p>
      </div>
      <div>
        {chosen.map(({ id, label }) => (
          <div key={id} className={cn(openId === id ? 'pb-4 pt-1' : 'border-b border-border')}>
            {openId === id ? (<>
              <label className="block">
                <span className="mb-2.5 block break-words text-[17px] font-semibold text-forest dark:text-foreground">{label}</span>
                <textarea
                  ref={boxRef}
                  value={details[noteKey(id)] ?? ''}
                  onChange={(e) => onDetailsChange({ ...details, [noteKey(id)]: e.target.value.slice(0, 300) })}
                  rows={chosen.length > 1 ? 4 : 5}
                  placeholder={t('onboarding.lifeExperience.detailPlaceholder', 'What is happening, and when it tends to show up')}
                  className="block w-full resize-none rounded-[18px] border border-card-border bg-card px-4 py-3.5 text-[16px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/60"
                />
              </label>
              {!wrote(id) && !choiceNeedsHelp(id) && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button
                    type="button"
                    onClick={() => onDetailsChange({ ...details, [noteKey(id)]: say("I'm not sure yet") })}
                    className="min-h-11 rounded-full border border-card-border bg-card px-5 text-[15px] font-medium text-foreground hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {say("I'm not sure yet")}
                  </button>
                  {asked?.id === id && <p role="alert" className="text-[15px] text-foreground">{say('A few words are enough.')}</p>}
                </div>
              )}
            </>) : (
              <button
                type="button"
                onClick={() => { openedByTap.current = true; setOpenId(id); }}
                className="flex min-h-[60px] w-full items-center gap-3 py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-[16px] font-medium leading-snug text-foreground">{label}</span>
                  {wrote(id) && <span className="mt-0.5 block truncate text-sm text-muted-foreground">{wrote(id)}</span>}
                </span>
                {wrote(id)
                  ? <Check className="h-5 w-5 shrink-0 text-forest dark:text-foreground" aria-hidden="true" />
                  : <Plus className="h-5 w-5 shrink-0 text-forest dark:text-foreground" aria-hidden="true" />}
              </button>
            )}
            <div role="status">{helpFor === id && <div className={openId === id ? 'pt-3' : 'pb-4'}><SelfHarmHelpNote /></div>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
