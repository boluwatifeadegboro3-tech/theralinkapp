// Server-side AI consent gate.
//
// Every AI feature that processes a user's personal content must check consent
// here before calling a model. Consent lives in public.user_preferences and is
// never trusted from the client request body.

// deno-lint-ignore no-explicit-any
type SupabaseLike = any;

export interface AiConsent {
  aiFeatures: boolean;
  personalization: boolean;
  memory: boolean;
  therapistSharing: boolean;
}

export const DEFAULT_CONSENT: AiConsent = {
  aiFeatures: true,
  personalization: true,
  memory: true,
  therapistSharing: true,
};

/**
 * Reads the user's AI consent settings. Defaults to permissive only when no
 * preferences row exists yet (matching the product default shown in Settings).
 */
export async function getAiConsent(
  supabase: SupabaseLike,
  userId: string,
): Promise<AiConsent> {
  try {
    const { data, error } = await supabase
      .from("user_preferences")
      .select(
        "ai_features_enabled, ai_personalization_enabled, ai_memory_enabled, ai_therapist_sharing_enabled",
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) return { ...DEFAULT_CONSENT };

    return {
      aiFeatures: data.ai_features_enabled !== false,
      personalization: data.ai_personalization_enabled !== false,
      memory: data.ai_memory_enabled !== false,
      therapistSharing: data.ai_therapist_sharing_enabled !== false,
    };
  } catch {
    return { ...DEFAULT_CONSENT };
  }
}

export type ConsentScope = "ai" | "personalization" | "memory" | "therapist_sharing";

export function consentAllows(consent: AiConsent, scope: ConsentScope): boolean {
  if (!consent.aiFeatures) return false;
  switch (scope) {
    case "ai":
      return true;
    case "personalization":
      return consent.personalization;
    case "memory":
      return consent.memory;
    case "therapist_sharing":
      return consent.therapistSharing;
  }
}

/**
 * Convenience guard. Returns a 200 "declined" Response when consent is absent,
 * so callers degrade gracefully instead of surfacing an error to the user.
 */
export async function requireAiConsent(
  supabase: SupabaseLike,
  userId: string,
  scope: ConsentScope,
  corsHeaders: Record<string, string>,
): Promise<Response | null> {
  const consent = await getAiConsent(supabase, userId);
  if (consentAllows(consent, scope)) return null;
  return new Response(
    JSON.stringify({
      declined: true,
      reason: "ai_consent_disabled",
      scope,
      message:
        "This AI feature is turned off in your privacy settings. You can turn it back on in Settings → Privacy & Data.",
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}
