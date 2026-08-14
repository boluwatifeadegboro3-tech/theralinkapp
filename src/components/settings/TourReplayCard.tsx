import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { startAppTour } from '@/components/onboarding/AppTour';

interface TourReplayCardProps {
  /** Tailors the copy to the surface it sits on. */
  audience?: 'client' | 'therapist';
}

/**
 * Lets anyone replay the guided walkthrough. The tour itself only opens
 * automatically once per person, so this is the way back to it.
 */
export function TourReplayCard({ audience = 'client' }: TourReplayCardProps) {
  const description =
    audience === 'therapist'
      ? 'A walkthrough of your console: clients, requests, sessions, notes, assignments and getting discovered.'
      : 'A walkthrough of Theralink: check-ins, Thera, your tools, guided tracks and progress.';

  return (
    <Card>
      <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <Compass className="w-5 h-5 text-primary" strokeWidth={1.7} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-foreground">Product tour</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">{description}</p>
        </div>
        <Button variant="outline" className="sm:shrink-0" onClick={() => startAppTour()}>
          Take the tour again
        </Button>
      </CardContent>
    </Card>
  );
}
