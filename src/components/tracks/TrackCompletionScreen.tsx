import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, RotateCcw, ArrowRight, Users } from 'lucide-react';

interface Track {
  id: string;
  name: string;
  description?: string;
}

interface TrackCompletionScreenProps {
  completedTrack: Track;
  recommendedTrack?: Track;
  onRepeatLater: () => void;
  onStartNext: (trackId: string) => void;
  onJoinCircle: () => void;
  onClose: () => void;
}

export function TrackCompletionScreen({
  completedTrack,
  recommendedTrack,
  onRepeatLater,
  onStartNext,
  onJoinCircle,
  onClose,
}: TrackCompletionScreenProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full animate-scale-in">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <CardTitle className="text-xl">You completed this track</CardTitle>
          <p className="text-muted-foreground text-sm mt-2">
            {completedTrack.name}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-accent/30 rounded-lg text-center">
            <p className="text-sm text-foreground">
              Showing up counts. You did the work.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">What next?</p>
            
            <Button
              variant="outline"
              className="w-full h-auto py-4 flex items-center gap-3 justify-start"
              onClick={onRepeatLater}
            >
              <RotateCcw className="h-5 w-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">Repeat this track later</p>
                <p className="text-sm text-muted-foreground">Come back when you need it</p>
              </div>
            </Button>

            {recommendedTrack && (
              <Button
                variant="outline"
                className="w-full h-auto py-4 flex items-center gap-3 justify-start hover:border-primary/30"
                onClick={() => onStartNext(recommendedTrack.id)}
              >
                <ArrowRight className="h-5 w-5 text-primary" />
                <div className="text-left">
                  <p className="font-medium">Start: {recommendedTrack.name}</p>
                  <p className="text-sm text-muted-foreground">Recommended next step</p>
                </div>
              </Button>
            )}

            <Button
              variant="ghost"
              className="w-full h-auto py-4 flex items-center gap-3 justify-start"
              onClick={onJoinCircle}
            >
              <Users className="h-5 w-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">Join a related peer circle</p>
                <p className="text-sm text-muted-foreground">Connect with others (optional)</p>
              </div>
            </Button>
          </div>

          <Button variant="ghost" className="w-full" onClick={onClose}>
            Return to dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
