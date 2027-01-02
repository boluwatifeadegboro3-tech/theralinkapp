import { assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { BRIEF_HEADINGS, BRIEF_SYSTEM_PROMPT, buildFallbackBrief, checkSends, type BriefDataset } from "./brief.ts";

// The full parsing checks live in src/lib/__tests__/sessionBrief.test.ts (vitest).

const empty: BriefDataset = {
  client: { name: "Jordan", goals: [] },
  sinceLastSessionLabel: "Mon 3 Mar",
  measurementSummary: { checkInCount90Days: 0, checkInsSinceLastSession: 0, dominantEmotionWords: [] },
  inTheirWords: [], practices: { sent: 0, completed: 0, overdue: [], items: [] }, toolsUsed: [],
  clientTopics: [], therapistTopics: [], carriedFromLastNote: [], plan: null,
  risk: { activeRiskFlags: [], recentResolvedRiskFlags: [], safeguardingAlerts: [] },
  lowestDays: [], clinicalTimeline: [],
};

Deno.test("the brief has its sections in order, matching the instructions", () => {
  const brief = buildFallbackBrief(empty);
  let last = -1;
  BRIEF_HEADINGS.forEach((h, i) => {
    const at = brief.indexOf(`${i + 1}. ${h}`);
    assert(at > last, `missing or out of order: ${h}`);
    last = at;
    assert(BRIEF_SYSTEM_PROMPT.includes(`${i + 1}. ${h}`), `prompt lacks: ${h}`);
  });
});

Deno.test("with nothing recorded it says so, invents nothing and shows no numbers", () => {
  const brief = buildFallbackBrief(empty);
  assert(brief.includes("Nothing shared since you last met."));
  assert(brief.includes("Nothing was recorded as agreed last time."));
  assert(brief.includes("They didn't say what helped this time."));
  assert(!/\d/.test(brief.replace(/^\d\. /gm, "")));
});

Deno.test("an exercise that does not exist is never suggested to a therapist", () => {
  const kept = checkSends("- The guilt | It came after a good step. | Send: pleasing-small-no");
  const dropped = checkSends("- The guilt | It came after a good step. | Send: made-up-exercise");
  assert(kept.endsWith("Send: pleasing-small-no"));
  assert(!dropped.includes("Send:"));
  assert(dropped.endsWith("It came after a good step."));
});
