import { useTranslation } from 'react-i18next';

interface SectionHeaderProps {
  label: string;
  subtitle?: string;
  showAll?: boolean;
  onToggle?: () => void;
  canToggle?: boolean;
}

export function SectionHeader({ label, subtitle, showAll, onToggle, canToggle = true }: SectionHeaderProps) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <div>
        <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{label}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {canToggle && onToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="shrink-0 text-xs font-medium px-3 py-1 rounded-full text-primary hover:bg-primary/[0.08] transition-colors"
        >
          {showAll ? t('sectionHeader.showLess') : t('sectionHeader.all')}
        </button>
      )}
    </div>
  );
}
