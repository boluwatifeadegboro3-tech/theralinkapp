import { Shield, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import {
  betweenSessionLabel,
  reviewCadenceClientCopy,
  reviewCadenceLabel,
  isBoundariesConfigured,
  NOT_REALTIME_COPY,
  EMERGENCY_COPY,
  type TherapistBoundaries,
} from '@/lib/therapistBoundaries';

interface Props {
  therapistName: string;
  boundaries: TherapistBoundaries | null;
  compact?: boolean;
}

// Client-facing "Working with {therapist}" panel.
// Used on the public therapist profile, in the invite-acceptance flow,
// and on /my-therapist so the expectations are always accessible.
export function WorkingWithTherapistPanel({ therapistName, boundaries, compact = false }: Props) {
  const configured = isBoundariesConfigured(boundaries);

  return (
    <Card className={compact ? 'border-border' : 'border-primary/20'}>
      <CardContent className={compact ? 'p-4 space-y-3' : 'p-6 space-y-4'}>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-foreground">Working with {therapistName}</h2>
        </div>

        {configured ? (
          <ul className="space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">✓</span>
              <span className="text-foreground">
                <span className="font-medium">Between sessions: </span>
                <span className="text-muted-foreground">{betweenSessionLabel(boundaries?.between_session_model)}</span>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span className="text-foreground">
                <span className="font-medium">Reviews: </span>
                <span className="text-muted-foreground">
                  {reviewCadenceLabel(boundaries?.review_cadence)} — {reviewCadenceClientCopy(boundaries?.review_cadence)}
                </span>
              </span>
            </li>
            {boundaries?.boundaries_public_note && (
              <li className="text-sm text-muted-foreground pl-6 whitespace-pre-line">
                {boundaries.boundaries_public_note}
              </li>
            )}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            {therapistName} has not yet set how they use Theralink between sessions. Ask them during your next session so you both agree on how it fits your work together.
          </p>
        )}

        <div className="rounded-lg bg-muted/60 border border-border p-3 space-y-1.5">
          <p className="text-xs text-muted-foreground">{NOT_REALTIME_COPY}</p>
          <p className="text-xs text-muted-foreground flex items-start gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 text-destructive shrink-0" />
            <span>{EMERGENCY_COPY}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
