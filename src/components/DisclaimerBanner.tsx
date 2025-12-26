import { Info } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <div className="bg-accent/50 border-b border-border px-4 py-3">
      <div className="container mx-auto flex items-start gap-3">
        <Info className="h-5 w-5 text-accent-foreground shrink-0 mt-0.5" />
        <p className="text-sm text-accent-foreground">
          THERALINK provides structured self-help tools and moderated peer support. It is not a medical service, not therapy, and does not provide diagnosis or treatment. If you are in danger or considering self-harm, contact your local emergency number or a crisis service immediately.
        </p>
      </div>
    </div>
  );
}