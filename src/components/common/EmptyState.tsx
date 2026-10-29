import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  body?: string;
  cta?: string;
  onCta?: () => void;
  /** Tighter padding for a dense admin/list context vs. a full page section. */
  compact?: boolean;
}

/** Shared "nothing here yet" treatment — title + optional body + optional CTA. */
export function EmptyState({ title, body, cta, onCta, compact }: EmptyStateProps) {
  return (
    <div className={compact ? 'text-center py-8 space-y-1.5' : 'text-center py-12 space-y-3'}>
      <p className="font-medium text-foreground">{title}</p>
      {body && <p className="text-sm text-muted-foreground max-w-sm mx-auto">{body}</p>}
      {cta && onCta && <Button onClick={onCta} variant="outline">{cta}</Button>}
    </div>
  );
}
