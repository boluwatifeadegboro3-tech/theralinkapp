import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

export function EmergencyRegulationButton() {
  return (
    <Link
      to="/emergency-calm"
      className="fixed bottom-20 right-4 z-50 flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 animate-pulse-gentle"
      aria-label="Emergency calm - one-tap regulation"
    >
      <Heart className="h-5 w-5" />
      <span className="text-sm font-medium">Calm Now</span>
    </Link>
  );
}
