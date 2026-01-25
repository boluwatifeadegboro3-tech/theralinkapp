import { Card, CardContent } from '@/components/ui/card';
import { RiskFlagCard } from './RiskFlagCard';
import type { RiskFlag } from './types';

interface ModeratorFlagsTabProps {
  riskFlags: RiskFlag[];
  resolvingFlagId: string | null;
  resolveNotes: string;
  loading: boolean;
  onResolveFlag: (flagId: string) => void;
  onSetResolvingId: (id: string | null) => void;
  onSetResolveNotes: (notes: string) => void;
}

export function ModeratorFlagsTab({
  riskFlags,
  resolvingFlagId,
  resolveNotes,
  loading,
  onResolveFlag,
  onSetResolvingId,
  onSetResolveNotes,
}: ModeratorFlagsTabProps) {
  if (riskFlags.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No active risk flags. Great job!
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {riskFlags.map((flag) => (
        <RiskFlagCard
          key={flag.id}
          flag={flag}
          resolvingFlagId={resolvingFlagId}
          resolveNotes={resolveNotes}
          loading={loading}
          onResolve={onResolveFlag}
          onSetResolvingId={onSetResolvingId}
          onSetResolveNotes={onSetResolveNotes}
        />
      ))}
    </div>
  );
}
