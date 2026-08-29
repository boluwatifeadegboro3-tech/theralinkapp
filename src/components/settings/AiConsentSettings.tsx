import { Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useAiConsent, type AiConsentSettings as Settings } from "@/hooks/useAiConsent";

interface Row {
  key: keyof Settings;
  title: string;
  description: string;
}

const ROWS: Row[] = [
  {
    key: "ai_features_enabled",
    title: "AI support (Thera)",
    description:
      "Turn off to stop all AI features. Nothing you write is sent to an AI model while this is off.",
  },
  {
    key: "ai_personalization_enabled",
    title: "Personalised suggestions",
    description:
      "Lets Thera use your check-ins and reflections to shape Today's Focus and insights.",
  },
  {
    key: "ai_memory_enabled",
    title: "Remember things between sessions",
    description:
      "Saves short notes about what matters to you so you do not have to repeat yourself.",
  },
  {
    key: "ai_therapist_sharing_enabled",
    title: "Share summaries with my therapist",
    description:
      "Only applies if you are connected to a therapist. Controls automatic session summaries and digests.",
  },
];

export function AiConsentSettings() {
  const { settings, loading, update } = useAiConsent();

  if (loading) {
    return <Skeleton className="h-32 w-full" />;
  }

  const masterOff = !settings.ai_features_enabled;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground flex items-start gap-2">
        <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
        You choose what Theralink's AI can do. These settings are enforced on our
        servers, not just in the app. Your content is never used to train AI models.
      </p>
      {ROWS.map((row) => {
        const disabled = masterOff && row.key !== "ai_features_enabled";
        return (
          <div
            key={row.key}
            className={`flex items-start justify-between gap-4 p-3 rounded-lg bg-muted/30 ${
              disabled ? "opacity-50" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground">{row.title}</p>
              <p className="text-sm text-muted-foreground">{row.description}</p>
            </div>
            <Switch
              checked={disabled ? false : settings[row.key]}
              disabled={disabled}
              onCheckedChange={(value) => update(row.key, value)}
              aria-label={row.title}
            />
          </div>
        );
      })}
    </div>
  );
}
