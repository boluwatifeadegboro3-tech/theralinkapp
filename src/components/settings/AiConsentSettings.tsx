import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from "react-i18next";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useAiConsent, type AiConsentSettings as Settings } from "@/hooks/useAiConsent";

interface Row {
  key: keyof Settings;
  i18nKey: string;
}

const ROWS: Row[] = [
  { key: "ai_features_enabled", i18nKey: "aiFeatures" },
  { key: "ai_personalization_enabled", i18nKey: "personalization" },
  { key: "ai_memory_enabled", i18nKey: "memory" },
  { key: "ai_therapist_sharing_enabled", i18nKey: "therapistSharing" },
  { key: "ai_toolkit_sharing_enabled", i18nKey: "toolkitSharing" },
];

export function AiConsentSettings() {
  const { t } = useTranslation("settings");
  const { settings, loading, update } = useAiConsent();

  if (loading) {
    return <Skeleton className="h-32 w-full" />;
  }

  const masterOff = !settings.ai_features_enabled;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground flex items-start gap-2">
        <TheralinkMark className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
        {t("aiConsentSettings.intro")}
      </p>
      {ROWS.map((row) => {
        // Toolkit/Moment sharing is meaningless without the broader
        // therapist-sharing consent it rides inside of (same relationship
        // check_ins' and captured_moments' per-entry flags already have to
        // it, enforced server-side in generate-session-prep).
        const disabled =
          (masterOff && row.key !== "ai_features_enabled") ||
          (row.key === "ai_toolkit_sharing_enabled" && !settings.ai_therapist_sharing_enabled);
        const title = t(`aiConsentSettings.rows.${row.i18nKey}.title`);
        const description = t(`aiConsentSettings.rows.${row.i18nKey}.description`);
        return (
          <div
            key={row.key}
            className={`flex items-start justify-between gap-4 p-3 rounded-lg bg-muted/30 ${
              disabled ? "opacity-50" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground">{title}</p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <Switch
              checked={disabled ? false : settings[row.key]}
              disabled={disabled}
              onCheckedChange={(value) => update(row.key, value)}
              aria-label={title}
            />
          </div>
        );
      })}
    </div>
  );
}
