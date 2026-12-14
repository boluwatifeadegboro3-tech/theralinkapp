import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { BRIEF_HEADINGS, BRIEF_SYSTEM_PROMPT, buildFallbackBrief, type BriefDataset } from "./brief.ts";

const empty: BriefDataset = {
  client: { name: "Jordan", goals: [] },
  sinceLastSessionLabel: "Mon 3 Mar",
  measurementSummary: {
    checkInCount90Days: 0, checkInsSinceLastSession: 0, averageMood: "Not enough data", averageStress: "Not enough data",
    averageSleep: "Not enough data", averageEnergy: "Not enough data", moodTrend: "Not enough data", stressTrend: "Not enough data",
    dominantEmotionWords: [],
  },
  inTheirWords: [], practices: { sent: 0, completed: 0, overdue: [], items: [] }, toolsUsed: [],
  clientTopics: [], therapistTopics: [], carriedFromLastNote: [], plan: null,
  risk: { activeRiskFlags: [], recentResolvedRiskFlags: [], safeguardingAlerts: [] },
  lowestDays: [], clinicalTimeline: [],
};

Deno.test("the brief always has the seven sections a therapist reads, in order", () => {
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
  assert(brief.includes("No open safety flags."));
  assert(brief.includes("No earlier session notes saved."));
  assert(brief.includes("No check-ins recorded yet."));
  assert(brief.includes("No practices sent yet."));
  assert(brief.includes("They have not added any topics."));
  assert(brief.includes("No treatment plan saved yet."));
  assert(!/improv|declin|pattern/i.test(brief));
});

Deno.test("open flags lead, and the client's own topics and goals are carried through word for word", () => {
  const brief = buildFallbackBrief({
    ...empty,
    measurementSummary: { ...empty.measurementSummary, checkInCount90Days: 6, checkInsSinceLastSession: 3, averageMood: "4.3", averageStress: "7.0", moodTrend: "Declining", stressTrend: "Increasing concern", dominantEmotionWords: ["Anxious (3)"] },
    risk: { activeRiskFlags: ["Tue 4 Mar: Low mood with hopeless wording"], recentResolvedRiskFlags: [], safeguardingAlerts: [] },
    practices: { sent: 2, completed: 1, overdue: ["Worry Tree (due Wed 5 Mar)"], items: [] },
    clientTopics: ["The argument with my sister"],
    plan: { workingOn: "Evening worry", approach: "", betweenSessions: "", reviewDate: "", goals: ['Goal "Sleep through the night": working on it'] },
  });
  const lines = brief.split("\n");
  assertEquals(lines[1], "- Open flag: Tue 4 Mar: Low mood with hopeless wording");
  assert(brief.includes("- From them: The argument with my sister"));
  assert(brief.includes("1 of 2 practices done."));
  assert(brief.includes("- Overdue: Worry Tree (due Wed 5 Mar)"));
  assert(brief.includes('- Goal "Sleep through the night": working on it'));
  assert(brief.includes("Based on: 3 check-ins, 2 practices and 1 topic since Mon 3 Mar."));
});

Deno.test("earlier session notes are carried forward with their dates, before this week's figures", () => {
  const brief = buildFallbackBrief({
    ...empty,
    carriedFromLastNote: ["Ask how the conversation with her manager went"],
    earlierSessions: ["Mon 17 Feb: scan results due 6 Mar; agreed to tell her sister"],
  });
  const carried = brief.indexOf("2. Carried from earlier sessions");
  const since = brief.indexOf("3. Since you last met");
  const section = brief.slice(carried, since);
  assert(section.includes("- To pick up from your last note: Ask how the conversation with her manager went"));
  assert(section.includes("- Mon 17 Feb: scan results due 6 Mar; agreed to tell her sister"));
  assert(!brief.includes("No earlier session notes saved."));
});
