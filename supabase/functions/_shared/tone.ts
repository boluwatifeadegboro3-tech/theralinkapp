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
    "Use plain, everyday words in the language you are replying in. No clinical or therapy jargon (no 'dysregulation', 'somatic', 'maladaptive').",
  gender_neutral:
    "Use gender-neutral wording throughout. Never assume or imply gender.",
  no_toxic_positivity:
    "No cheerleading, no forced brightness, no 'you've got this'. Stay level and honest.",
  direct:
    "Be direct. Say the thing in the first sentence. Skip long soft openings and hedging. If they keep circling a problem, name it plainly.",
  no_diagnosis_language:
    "Avoid diagnostic labels ('depression', 'anxiety disorder', 'trauma response'). Describe the lived experience instead.",
  shorter_replies:
    "Keep replies short — a few sentences at most unless they ask for more.",
  gentle:
    "Be gentle, warm and patient. Go slowly, acknowledge how hard things are before anything else, and never push.",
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

  // Pronouns are typed by the person, so only letters and a few separators reach the instructions.
  const pronouns = typeof profile.pronouns === "string"
    ? profile.pronouns.replace(/[^\p{L}\p{M} /,'’-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40).trim()
    : "";
  const lines: string[] = [];

  if (pronouns && pronouns.toLowerCase() !== "prefer not to say") {
    lines.push(`Their pronouns are ${pronouns}. Use them if you ever refer to them in the third person.`);
  }
  lines.push(...rules);

  if (lines.length === 0) return "";

  const adapt = rules.length > 1
    ? `\n\nThey chose more than one, so use them together and let what they are saying right now decide which one leads. When they are making excuses, avoiding something, or stuck repeating a pattern they want to change, lead with the firmest choice (for example tough love or being direct) and say the hard thing plainly. When they are grieving, frightened, ashamed or exhausted, lead with the gentler choice and keep the honesty kind. Never drop a choice completely: if one is set aside for a moment, come back to it as soon as it fits.`

      : "";

  return `\n\n## How This Person Wants To Be Spoken To (they chose this themselves in Settings, so honour it in every reply)\n- ${lines.join("\n- ")}${adapt}\n\nSafety comes first: whenever anything touches self-harm, suicide, abuse or crisis, be warm, gentle and steady, whatever they chose above.`;
}
