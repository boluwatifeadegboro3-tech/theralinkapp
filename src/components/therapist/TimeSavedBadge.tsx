import { Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTimeSaved } from '@/hooks/useTimeSaved';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const LABELS: Record<string, string> = {
  note_draft: 'Note drafts',
  digest_read: 'Pre-session digests',
  assessment_autoscored: 'Auto-scored assessments',
  suggestion_sent: 'Suggestions sent',
  recap_generated: 'Recaps generated',
  soap_draft: 'SOAP drafts',
};

export function TimeSavedBadge() {
  const { user } = useAuth();
  const { hours, breakdown, loading } = useTimeSaved(user?.id);

  if (loading || hours < 0.05) return null;

  const display = hours >= 1 ? `${hours.toFixed(1)} hrs` : `${Math.round(hours * 60)} min`;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">
            <Clock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">≈{display} saved this week</span>
            <span className="sm:hidden">≈{display}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="text-xs font-medium mb-1">Time saved by TheraLink this week</div>
          <div className="space-y-0.5">
            {Object.entries(breakdown).map(([src, secs]) => (
              <div key={src} className="flex justify-between gap-3 text-xs">
                <span>{LABELS[src] || src}</span>
                <span className="tabular-nums">
                  {secs >= 60 ? `${Math.round(secs / 60)}m` : `${secs}s`}
                </span>
              </div>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
