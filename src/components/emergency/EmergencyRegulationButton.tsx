import { useState } from 'react';
import { Heart } from 'lucide-react';
import { SpiralSessionModal } from './spiral-v2';

export function EmergencyRegulationButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-36 right-4 z-50 flex items-center gap-2 px-5 py-4 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 animate-pulse-gentle md:bottom-24"
        aria-label="I'm spiraling - talk to Thera"
      >
        <Heart className="h-5 w-5" />
        <span className="text-sm font-semibold">I'm Spiraling</span>
      </button>

      <SpiralSessionModal open={open} onOpenChange={setOpen} />
    </>
  );
}
