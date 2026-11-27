import { Switch } from '@/components/ui/switch';
import { useAiConsent } from '@/hooks/useAiConsent';

/** One clear switch for "Picked for you" suggestions on the dashboard. */
export function PersonalisedSuggestionsSetting() {
  const { settings, loading, saving, update } = useAiConsent();
  const on = settings.ai_personalization_enabled;
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p id="personalised-suggestions-label" className="text-sm font-medium text-foreground">Personalised suggestions</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Suggest exercises, reads and programmes based on what you've saved and found helpful before. Nothing is shared, and you can turn this off any time.
        </p>
      </div>
      <Switch
        aria-labelledby="personalised-suggestions-label"
        checked={on}
        disabled={loading || saving}
        onCheckedChange={(v) => void update('ai_personalization_enabled', v)}
      />
    </div>
  );
}
