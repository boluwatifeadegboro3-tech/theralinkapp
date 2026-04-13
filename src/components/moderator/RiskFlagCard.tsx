import { AlertTriangle, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import type { RiskFlag } from './types';
import { useTranslation } from 'react-i18next';

interface RiskFlagCardProps {
  flag: RiskFlag;
  resolvingFlagId: string | null;
  resolveNotes: string;
  loading: boolean;
  onResolve: (flagId: string) => void;
  onSetResolvingId: (id: string | null) => void;
  onSetResolveNotes: (notes: string) => void;
}

export function RiskFlagCard({
  flag,
  resolvingFlagId,
  resolveNotes,
  loading,
  onResolve,
  onSetResolvingId,
  onSetResolveNotes,
}: RiskFlagCardProps) {
  const { t } = useTranslation('moderator');

  return (
    <Card className="border-destructive/30">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="font-medium text-foreground">Risk Flag</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">{flag.reason}</p>
            <p className="text-xs text-muted-foreground">
              User: {flag.user_id.slice(0, 8)}... • 
              {new Date(flag.created_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="destructive">Active</Badge>
            <Dialog open={resolvingFlagId === flag.id} onOpenChange={(open) => !open && onSetResolvingId(null)}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onSetResolvingId(flag.id)}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Resolve
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Resolve Risk Flag</DialogTitle>
                  <DialogDescription>
                    Add notes about how this flag was resolved.
                  </DialogDescription>
                </DialogHeader>
                <Textarea
                  placeholder="Resolution notes (optional)..."
                  value={resolveNotes}
                  onChange={(e) => onSetResolveNotes(e.target.value)}
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => onSetResolvingId(null)}>
                    Cancel
                  </Button>
                  <Button 
                    variant="hero" 
                    onClick={() => onResolve(flag.id)}
                    disabled={loading}
                  >
                    {loading ? 'Resolving...' : 'Mark as Resolved'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
