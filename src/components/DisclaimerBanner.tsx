import { useState, useEffect } from 'react';
import { Info, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function DisclaimerBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const [canDismiss, setCanDismiss] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(3);

  useEffect(() => {
    if (secondsRemaining > 0) {
      const timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setCanDismiss(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, []);

  if (!isVisible) return null;

  return (
    <aside
      role="region"
      aria-label="Important safety disclaimer"
      className="bg-accent/50 border-b border-border px-3 py-2"
    >
      <div className="container mx-auto flex items-start gap-2">
        <Info className="h-4 w-4 text-accent-foreground shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-accent-foreground flex-1">
          Theralink provides structured self-help tools and moderated peer support. It is not a medical service, not therapy, and does not provide diagnosis or treatment. If you are in danger or considering self-harm, contact your local emergency number or a crisis service immediately.
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => canDismiss && setIsVisible(false)}
          disabled={!canDismiss}
          className={`shrink-0 h-6 w-6 p-0 ${!canDismiss ? 'opacity-50 cursor-not-allowed' : 'hover:bg-accent'}`}
          aria-label={canDismiss ? 'Dismiss notice' : `Dismiss in ${secondsRemaining}s`}
        >
          {canDismiss ? (
            <X className="h-4 w-4" />
          ) : (
            <span className="text-xs font-medium">{secondsRemaining}</span>
          )}
        </Button>
      </div>
    </aside>
  );
}
