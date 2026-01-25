import { Flag, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { RiskFlag, Profile } from './types';

interface RiskFlagsTabProps {
  riskFlags: RiskFlag[];
  profiles: Profile[];
  onResolveFlag: (flagId: string) => void;
}

export function RiskFlagsTab({ riskFlags, profiles, onResolveFlag }: RiskFlagsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk Flags</CardTitle>
        <CardDescription>
          Review and resolve risk flags to restore user access.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {riskFlags.map((flag) => {
            const flaggedUser = profiles.find(p => p.id === flag.user_id);
            return (
              <div 
                key={flag.id}
                className={`p-4 border rounded-lg ${
                  flag.resolved 
                    ? 'border-border bg-muted/50' 
                    : 'border-destructive/30 bg-destructive/5'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Flag className={`h-4 w-4 ${flag.resolved ? 'text-muted-foreground' : 'text-destructive'}`} />
                      <span className={`font-medium ${flag.resolved ? 'text-muted-foreground' : 'text-foreground'}`}>
                        {flag.resolved ? 'Resolved' : 'Active Flag'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{flag.reason}</p>
                    <p className="text-xs text-muted-foreground">
                      User: {flaggedUser?.email || flag.user_id.slice(0, 8) + '...'} • 
                      {new Date(flag.created_at).toLocaleString()}
                    </p>
                  </div>
                  {!flag.resolved && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => onResolveFlag(flag.id)}
                    >
                      <Check className="h-4 w-4" />
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
          {riskFlags.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No risk flags found.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
