interface SectionHeaderProps {
  label: string;
  subtitle?: string;
  showAll?: boolean;
  onToggle?: () => void;
  canToggle?: boolean;
}

export function SectionHeader({ label, subtitle, showAll, onToggle, canToggle = true }: SectionHeaderProps) {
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
          className="shrink-0 text-xs font-medium px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
        >
          {showAll ? 'Show less' : 'All'}
        </button>
      )}
    </div>
  );
}
