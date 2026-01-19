import { useState } from 'react';
import { Heart } from 'lucide-react';
import { CalmNowModal } from './CalmNowModal';

export function EmergencyRegulationButton() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="fixed bottom-32 right-4 z-50 flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 animate-pulse-gentle md:bottom-20"
        aria-label="Emergency calm - one-tap regulation"
      >
        <Heart className="h-5 w-5" />
        <span className="text-sm font-medium">Calm Now</span>
      </button>

      <CalmNowModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}
