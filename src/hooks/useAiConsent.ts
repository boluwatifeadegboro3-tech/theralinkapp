import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export interface AiConsentSettings {
  ai_features_enabled: boolean;
  ai_personalization_enabled: boolean;
  ai_memory_enabled: boolean;
  ai_therapist_sharing_enabled: boolean;
}

const DEFAULTS: AiConsentSettings = {
  ai_features_enabled: true,
  ai_personalization_enabled: true,
  ai_memory_enabled: true,
  ai_therapist_sharing_enabled: true,
};

export function useAiConsent() {
  const { user } = useAuth();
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
          "ai_features_enabled, ai_personalization_enabled, ai_memory_enabled, ai_therapist_sharing_enabled",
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
      const next = { ...settings, [key]: value };
      setSettings(next);
      setSaving(true);
      await supabase.from("user_preferences").upsert(
        {
          user_id: user.id,
          ...next,
          ai_consent_updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      setSaving(false);
    },
    [user, settings],
  );

  return { settings, loading, saving, update };
}
