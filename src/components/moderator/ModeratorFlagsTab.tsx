import { Card, CardContent } from '@/components/ui/card';
import { RiskFlagCard } from './RiskFlagCard';
import type { RiskFlag } from './types';
import { useSay } from '@/i18n/plain';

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
  const say = useSay();

  if (riskFlags.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <p>{say('No safety flags in your circles.')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{say('Only people in circles you run show here.')}</p>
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
