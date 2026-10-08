import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { cleanAiText } from "@/lib/text/cleanAiText";

const FALLBACK = "Whatever today holds, showing up for yourself in small ways is enough.";

function todayKey(userId: string, language: string): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `theralink:daily_reflection:${userId}:${yyyy}-${mm}-${dd}:${language}`;
}

export function useDailyReflection() {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const [reflection, setReflection] = useState<string>(FALLBACK);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchReflection = useCallback(
    async (force = false) => {
      if (!user?.id) return;
      const key = todayKey(user.id, i18n.language);

      if (!force) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            setReflection(cleanAiText(cached) || FALLBACK);
            setLoading(false);
            return;
          }
        } catch {
          /* ignore */
        }
      }

      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke(
          "generate-daily-reflection",
          { body: { language: i18n.language } },
        );
        const text: string | undefined =
          !error && data && typeof (data as any).reflection === "string"
            ? (data as any).reflection
            : undefined;
        const next = text && text.trim().length > 0 ? text.trim() : FALLBACK;
        setReflection(cleanAiText(next) || FALLBACK);
        try {
          localStorage.setItem(key, next);
        } catch {
          /* ignore */
        }
      } catch {
        setReflection(FALLBACK);
      } finally {
        setLoading(false);
      }
    },
    [user?.id, i18n.language],
  );

  useEffect(() => {
    fetchReflection(false);
  }, [fetchReflection]);

  useEffect(() => {
    if (!user?.id) return;
    const key = todayKey(user.id, i18n.language);

    const refresh = () => {
      try {
        localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
      fetchReflection(true);
    };

    const events = [
      "theralink:check-in-saved",
      "theralink:carrying-updated",
      "theralink:focus-plan-updated",
    ];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => events.forEach((e) => window.removeEventListener(e, refresh));
  }, [user?.id, fetchReflection]);

  return { reflection, loading };
}
