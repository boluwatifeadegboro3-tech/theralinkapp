import { Clock } from 'lucide-react';

interface Props {
  minutes?: number;
  variant?: 'hero' | 'footer';
}

export function SessionSavingsCard({ minutes = 12, variant = 'hero' }: Props) {
  if (variant === 'footer') {
    return (
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center gap-3">
        <Clock className="h-5 w-5 text-primary shrink-0" />
        <p className="text-sm text-foreground">
          Reading this digest ={' '}
          <span className="font-semibold">~{minutes} minutes saved</span> at the
          start of your session.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
      <div className="flex items-start gap-3">
        <Clock className="h-5 w-5 text-primary shrink-0 mt-1" />
        <p className="text-lg leading-snug text-foreground">
          Therapists save{' '}
          <span className="font-semibold text-primary">~10–15 minutes</span> per
          session by reading Theralink's before your session digest instead of asking
          clients to recap.
        </p>
      </div>
    </div>
  );
}
