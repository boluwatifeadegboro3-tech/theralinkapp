import { useSay } from '@/i18n/plain';
import { useTranslation } from 'react-i18next';
import { Check, Ear, ListChecks, Wind } from 'lucide-react';
import type { TheraMode } from '@/hooks/useSupportChat';

const MODES: { id: TheraMode; icon: typeof Ear; labelKey: string; label: string; hintKey: string; hint: string }[] = [
  { id: 'listen', icon: Ear, labelKey: 'support:modes.listen', label: 'Just listen', hintKey: 'support:modes.listenHint', hint: "I'll hear you out. No advice unless you ask." },
  { id: 'sort', icon: ListChecks, labelKey: 'support:modes.sort', label: 'Help me sort it out', hintKey: 'support:modes.sortHint', hint: "We'll untangle it and find one next step." },
  { id: 'calm', icon: Wind, labelKey: 'support:modes.calm', label: 'Calm me down', hintKey: 'support:modes.calmHint', hint: "I'll guide you through a short reset, step by step." },
];

const CHOSEN: Record<TheraMode, string> = {
  listen: "I'll just listen. Type below when you're ready.",
  sort: "We'll sort it out together. Type below when you're ready.",
  calm: "We'll calm things down first. Type below when you're ready.",
};

/**
 * Lets the person say how they want Thera to help before they start, so a
 * vent isn't met with advice and a request for a plan isn't met with a mirror.
 * Choosing nothing leaves it to Thera to read what they need.
 */
export function TheraModePicker({ value, onChange, disabled }: { value: TheraMode | null; onChange: (mode: TheraMode | null) => void; disabled?: boolean }) {
  const { t } = useTranslation(['support']);
  const say = useSay();
  return (
    <fieldset>
      <legend className="mb-3 font-display text-lg text-foreground">
        {t('support:modes.question', 'How would you like me to help?')}
      </legend>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {MODES.map(({ id, icon: Icon, labelKey, label, hintKey, hint }, i) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onChange(selected ? null : id)}
              className={`flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-50 ${i > 0 ? 'border-t border-border/70' : ''} ${selected ? 'bg-sage-pale' : 'hover:bg-muted/60'}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? 'bg-forest text-cream' : 'bg-sage-pale text-forest'}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-foreground">{t(labelKey, label)}</span>
                <span className="block text-[13px] leading-snug text-muted-foreground">{t(hintKey, hint)}</span>
              </span>
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-forest bg-forest' : 'border-border'}`} aria-hidden="true">
                {selected && <Check className="h-3 w-3 text-cream" strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 px-1 text-[13px] text-muted-foreground" aria-live="polite">
        {value
          ? say(CHOSEN[value])
          : t('support:modes.optional', 'Optional. You can also just start typing.')}
      </p>
    </fieldset>
  );
}
