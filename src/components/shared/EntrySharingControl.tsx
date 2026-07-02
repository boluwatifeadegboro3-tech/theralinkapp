import { Lock, UserCheck, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SharingChoice = 'private' | 'share' | 'summary';

interface Props {
  value: SharingChoice;
  onChange: (v: SharingChoice) => void;
  therapistConnected: boolean;
  className?: string;
}

// 3-state per-entry sharing control used in check-in, journal, and reflect flows.
// Default is 'private'. When no therapist is connected, only 'private' is shown.
export function EntrySharingControl({ value, onChange, therapistConnected, className }: Props) {
  const options: { key: SharingChoice; icon: JSX.Element; label: string; hint: string }[] = [
    { key: 'private', icon: <Lock className="h-4 w-4" />, label: 'Keep private', hint: 'Only you can see this.' },
    { key: 'share', icon: <UserCheck className="h-4 w-4" />, label: 'Share with therapist', hint: 'Available for them to read when they next review Theralink.' },
    { key: 'summary', icon: <FileText className="h-4 w-4" />, label: 'Include in next summary', hint: 'Counted in your next session summary, but not opened individually.' },
  ];

  const visible = therapistConnected ? options : options.slice(0, 1);

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Sharing</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {visible.map((opt) => {
          const active = value === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onChange(opt.key)}
              className={cn(
                'text-left rounded-lg border p-3 transition-colors',
                active
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 bg-card'
              )}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                {opt.icon}
                {opt.label}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{opt.hint}</p>
            </button>
          );
        })}
      </div>
      {!therapistConnected && (
        <p className="text-[11px] text-muted-foreground">
          Connect with a therapist to share entries with them.
        </p>
      )}
    </div>
  );
}

export function sharingToFlags(choice: SharingChoice): {
  is_shared_with_therapist: boolean;
  session_summary_include: boolean;
} {
  switch (choice) {
    case 'share':
      return { is_shared_with_therapist: true, session_summary_include: true };
    case 'summary':
      return { is_shared_with_therapist: false, session_summary_include: true };
    case 'private':
    default:
      return { is_shared_with_therapist: false, session_summary_include: false };
  }
}
