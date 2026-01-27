import { useState } from 'react';
import { Heart } from 'lucide-react';
import { SpiralInterruptionModal } from './SpiralInterruptionModal';

export function EmergencyRegulationButton() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="fixed bottom-36 right-4 z-50 flex items-center gap-2 px-5 py-4 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 animate-pulse-gentle md:bottom-24"
        aria-label="I'm spiraling - one-tap regulation"
      >
        <Heart className="h-5 w-5" />
        <span className="text-sm font-semibold">I'm Spiraling</span>
      </button>

      <SpiralInterruptionModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}
