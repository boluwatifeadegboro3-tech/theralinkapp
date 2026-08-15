import { Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface TourReplayCardProps {
  /** Tailors the copy to the surface it sits on. */
  audience?: 'client' | 'therapist';
}

/**
 * Lets anyone replay the guided walkthrough. The tour only lives on the home
 * screens, so this navigates there with a flag that opens it on arrival.
 */
export function TourReplayCard({ audience = 'client' }: TourReplayCardProps) {
  const navigate = useNavigate();
  const description =
    audience === 'therapist'
      ? 'A walkthrough of your console: clients, requests, sessions, notes, assignments and getting discovered.'
      : 'A walkthrough of Theralink: check-ins, Thera, your tools, guided tracks and progress.';

  const start = () => {
    navigate(audience === 'therapist' ? '/therapist?tour=1' : '/dashboard?tour=1');
  };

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
        <Button variant="outline" className="sm:shrink-0" onClick={start}>
          Take the tour again
        </Button>
      </CardContent>
    </Card>
  );
}
