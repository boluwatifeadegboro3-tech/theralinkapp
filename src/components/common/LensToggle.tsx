import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFocusLens } from '@/hooks/useFocusLens';
import { cn } from '@/lib/utils';

interface LensToggleProps {
  /** Default to "focused" when lens is active. Set to false to default to "all". */
  defaultFocused?: boolean;
  className?: string;
}

/**
 * Small "Focused | All" toggle. Stores its state in the URL `?lens=` param so
 * the page can read it directly. Hidden when the user has no lens set.
 *
 * Pages should:
 *   const { lens, isFocused } = useLensToggle();
 *   const items = isFocused ? sortByLens(...) : raw;
 */
export function LensToggle({ defaultFocused = true, className }: LensToggleProps) {
  const { t } = useTranslation('common');
  const { hasAny } = useFocusLens();
  const [params, setParams] = useSearchParams();
  if (!hasAny) return null;

  const current = params.get('lens') ?? (defaultFocused ? 'focused' : 'all');
  const set = (v: 'focused' | 'all') => {
    const next = new URLSearchParams(params);
    next.set('lens', v);
    setParams(next, { replace: true });
  };

  const Btn = ({ value, label }: { value: 'focused' | 'all'; label: string }) => (
    <button
      type="button"
      onClick={() => set(value)}
      className={cn(
        'px-3 py-1 text-xs rounded-full transition-colors',
        current === value
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {label}
    </button>
  );

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-full bg-muted/60 border border-border/40',
        className,
      )}
      role="group"
      aria-label={t('lensToggle.ariaLabel')}
    >
      <Btn value="focused" label={t('lensToggle.focused')} />
      <Btn value="all" label={t('lensToggle.all')} />
    </div>
  );
}

/** Companion hook for pages using LensToggle. */
export function useLensToggle(defaultFocused = true) {
  const lens = useFocusLens();
  const [params] = useSearchParams();
  const current = params.get('lens') ?? (defaultFocused ? 'focused' : 'all');
  return {
    lens,
    isFocused: lens.hasAny && current === 'focused',
  };
}
