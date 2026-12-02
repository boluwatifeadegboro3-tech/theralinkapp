import { useTranslation } from 'react-i18next';
import { Ear, ListChecks, Wind } from 'lucide-react';
import type { TheraMode } from '@/hooks/useSupportChat';

const MODES: { id: TheraMode; icon: typeof Ear; labelKey: string; label: string; hintKey: string; hint: string }[] = [
  { id: 'listen', icon: Ear, labelKey: 'support:modes.listen', label: 'Just listen', hintKey: 'support:modes.listenHint', hint: "I'll hear you out. No advice unless you ask." },
  { id: 'sort', icon: ListChecks, labelKey: 'support:modes.sort', label: 'Help me sort it out', hintKey: 'support:modes.sortHint', hint: "We'll untangle it and find one next step." },
  { id: 'calm', icon: Wind, labelKey: 'support:modes.calm', label: 'Calm me down', hintKey: 'support:modes.calmHint', hint: "I'll guide you through a short reset, step by step." },
];

const CHOSEN: Record<TheraMode, string> = {
  listen: "Got it. I'll just listen. Type whatever's on your mind below. Tap again to undo.",
  sort: "Got it. We'll sort it out together. Tell me what's going on below. Tap again to undo.",
  calm: "Got it. We'll calm things down first. Tell me how you're feeling below. Tap again to undo.",
};

/**
 * Lets the person say how they want Thera to help before they start, so a
 * vent isn't met with advice and a request for a plan isn't met with a mirror.
 * Choosing nothing leaves it to Thera to read what they need.
 */
export function TheraModePicker({ value, onChange, disabled }: { value: TheraMode | null; onChange: (mode: TheraMode | null) => void; disabled?: boolean }) {
  const { t } = useTranslation(['support']);
  return (
    <fieldset>
      <legend className="mb-3 font-display text-lg text-foreground">
        {t('support:modes.question', 'How would you like me to help?')}
      </legend>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {MODES.map(({ id, icon: Icon, labelKey, label, hintKey, hint }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onChange(selected ? null : id)}
              className={`flex min-h-16 flex-col items-start gap-1 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 ${selected ? 'border-forest bg-sage-pale' : 'border-border bg-card hover:border-forest/40'}`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Icon className="h-4 w-4 text-forest" aria-hidden="true" />
                {t(labelKey, label)}
              </span>
              <span className="text-xs leading-5 text-muted-foreground">{t(hintKey, hint)}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[13px] text-muted-foreground" aria-live="polite">
        {value
          ? t(`support:modes.chosen.${value}`, CHOSEN[value])
          : t('support:modes.howItWorks', 'Pick one, then type below. It changes how I reply. Or just start typing, and I will follow your lead.')}
      </p>
    </fieldset>
  );
}
