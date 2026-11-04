import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { invalidateToolkitSharingPrefCache } from "@/lib/toolEntry";

export interface AiConsentSettings {
  ai_features_enabled: boolean;
  ai_personalization_enabled: boolean;
  ai_memory_enabled: boolean;
  ai_therapist_sharing_enabled: boolean;
  /** Per-entry default applied to new Toolkit/Moment entries at save time
   * (src/lib/toolEntry.ts) — opt-in, unlike the other three settings here,
   * since it governs a sharing control that previously didn't exist at all
   * rather than one being relaxed. Changing it never reshares or re-hides
   * anything already saved; it only affects what gets written next. */
  ai_toolkit_sharing_enabled: boolean;
}

const DEFAULTS: AiConsentSettings = {
  ai_features_enabled: true,
  ai_personalization_enabled: true,
  ai_memory_enabled: true,
  ai_therapist_sharing_enabled: true,
  ai_toolkit_sharing_enabled: false,
};

export function useAiConsent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState<AiConsentSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("user_preferences")
        .select(
          "ai_features_enabled, ai_personalization_enabled, ai_memory_enabled, ai_therapist_sharing_enabled, ai_toolkit_sharing_enabled",
        )
        .eq("user_id", user.id)
        .maybeSingle();
      if (cancelled) return;
      if (data) {
        setSettings({
          ai_features_enabled: data.ai_features_enabled !== false,
          ai_personalization_enabled: data.ai_personalization_enabled !== false,
          ai_memory_enabled: data.ai_memory_enabled !== false,
          ai_therapist_sharing_enabled: data.ai_therapist_sharing_enabled !== false,
          // Opt-in, unlike the three above: only true when explicitly set.
          ai_toolkit_sharing_enabled: data.ai_toolkit_sharing_enabled === true,
        });
      }
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const update = useCallback(
    async (key: keyof AiConsentSettings, value: boolean) => {
      if (!user) return;
      const previous = settings;
      const next = { ...settings, [key]: value };
      setSettings(next);
      setSaving(true);
      const { error } = await supabase.from("user_preferences").upsert(
        {
          user_id: user.id,
          ...next,
          ai_consent_updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      setSaving(false);
      if (!error && key === "ai_toolkit_sharing_enabled") {
        invalidateToolkitSharingPrefCache(user.id);
      }
      if (error) {
        // These toggles control whether data is shared with a therapist or
        // retained for personalization — a failed write must never look
        // like it took effect.
        setSettings(previous);
        toast({
          title: "Couldn't save that setting",
          description: error.message,
          variant: "destructive",
        });
      }
    },
    [user, settings, toast],
  );

  return { settings, loading, saving, update };
}
