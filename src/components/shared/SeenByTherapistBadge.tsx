import { Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Props {
  therapistName?: string;
  viewedAt: string;
  className?: string;
}

export function SeenByTherapistBadge({ therapistName, viewedAt, className = '' }: Props) {
  const ago = (() => {
    try {
      return formatDistanceToNow(new Date(viewedAt), { addSuffix: true });
    } catch {
      return '';
    }
  })();

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-[11px] text-muted-foreground bg-primary/5 border border-primary/10 rounded-full px-2 py-0.5 ${className}`}
      title="Your therapist has seen this"
    >
      <Eye className="h-3 w-3 text-primary" />
      <span>
        Seen by {therapistName || 'your therapist'}
        {ago && <> · {ago}</>}
      </span>
    </div>
  );
}
