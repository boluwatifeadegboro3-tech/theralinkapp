import { Lock } from 'lucide-react';

interface Props {
  variant?: 'inline' | 'block';
  className?: string;
}

export function DataPrivacyHint({ variant = 'inline', className = '' }: Props) {
  if (variant === 'block') {
    return (
      <div
        className={`flex items-start gap-2 rounded-md border border-primary/10 bg-primary/5 px-3 py-2 text-xs text-muted-foreground ${className}`}
      >
        <Lock className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
        <span>
          Encrypted, private to you, and never used to train AI. Only shared with your therapist
          if you choose.
        </span>
      </div>
    );
  }

  return (
    <p
      className={`inline-flex items-center gap-1 text-[11px] text-muted-foreground ${className}`}
    >
      <Lock className="h-3 w-3 text-primary" />
      Encrypted · private · not used for AI training
    </p>
  );
}
