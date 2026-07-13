import { FileText, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface SessionPrepQuickAccessProps {
  onOpenSessionPrep: () => void;
}

export function SessionPrepQuickAccess({ onOpenSessionPrep }: SessionPrepQuickAccessProps) {
  return (
    <Card className="border-primary/20">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <FileText className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">Pre-Session Digest</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              AI-powered prep summaries for your next client session.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2.5 gap-1.5"
              onClick={onOpenSessionPrep}
            >
              Open Pre-Session Digest
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
