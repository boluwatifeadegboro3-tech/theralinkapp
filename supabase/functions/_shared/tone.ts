/**
 * Language and emotional-register preferences chosen by the person in
 * Settings -> "How Thera speaks to you". These only shape *voice*, never
 * capability, and never override the safety rules in the calling prompt.
 *
 * Keep the keys in sync with TONE_OPTIONS in
 * src/components/settings/ToneSettings.tsx.
 */

const TONE_RULES: Record<string, string> = {
  plain_language:
    "Use plain, everyday English. No clinical or therapy jargon (no 'dysregulation', 'somatic', 'maladaptive').",
  gender_neutral:
    "Use gender-neutral wording throughout. Never assume or imply gender.",
  no_toxic_positivity:
    "No cheerleading, no forced brightness, no 'you've got this'. Stay level and honest.",
  direct:
    "Be direct. Say the thing in the first sentence. Skip long soft openings and hedging.",
  no_diagnosis_language:
    "Avoid diagnostic labels ('depression', 'anxiety disorder', 'trauma response'). Describe the lived experience instead.",
  shorter_replies:
    "Keep replies short — a few sentences at most unless they ask for more.",
  tough_love:
    "This person has said they're okay with tough love. When a pattern, an excuse, or avoidance is worth naming plainly, you may be direct and unflinching about it — even blunt — instead of softening it. This is still care, not harshness for its own sake: land the point, then stay with them. This NEVER applies to anything touching safety, self-harm, suicide, or crisis — in those moments always default to warm, gentle, and supportive regardless of this preference.",
};

export function buildTonePrompt(profile: {
  tone_preferences?: string[] | null;
  pronouns?: string | null;
} | null | undefined): string {
  if (!profile) return "";
  const rules = (Array.isArray(profile.tone_preferences) ? profile.tone_preferences : [])
    .map((key) => TONE_RULES[key])
    .filter(Boolean);

  const pronouns = typeof profile.pronouns === "string" ? profile.pronouns.trim() : "";
  const lines: string[] = [];

  if (pronouns && pronouns.toLowerCase() !== "prefer not to say") {
    lines.push(`Their pronouns are ${pronouns}. Use them if you ever refer to them in the third person.`);
  }
  lines.push(...rules);

  if (lines.length === 0) return "";

  return `\n\n## How This Person Wants To Be Spoken To (mandatory — they chose these themselves; always follow every one of them, in every reply, with no exceptions other than the safety override stated below)\n- ${lines.join("\n- ")}`;
}
