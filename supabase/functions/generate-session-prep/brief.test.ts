import { assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { BRIEF_HEADINGS, BRIEF_SYSTEM_PROMPT, buildFallbackBrief, type BriefDataset } from "./brief.ts";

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

Deno.test("the brief has its nine sections in order, matching the instructions", () => {
  const brief = buildFallbackBrief(empty);
  let last = -1;
  BRIEF_HEADINGS.forEach((h, i) => {
    const at = brief.indexOf(`${i + 1}. ${h}`);
    assert(at > last, `missing or out of order: ${h}`);
    last = at;
    assert(BRIEF_SYSTEM_PROMPT.includes(`${i + 1}. ${h}`), `prompt lacks: ${h}`);
  });
});

Deno.test("with nothing recorded it says so and invents nothing", () => {
  const brief = buildFallbackBrief(empty);
  assert(brief.includes("No open safety flags or alerts."));
  assert(brief.includes("Nothing written since you last met."));
  assert(brief.includes("No topics added."));
  assert(brief.includes("Nothing stands out."));
  assert(brief.includes("Nothing recorded since you last met."));
  assert(brief.includes("No earlier session notes saved."));
  assert(brief.includes("No treatment plan saved yet."));
  assert(!/improv|declin|pattern/i.test(brief));
});
