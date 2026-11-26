import { describe, it, expect } from "vitest";
import { buildSessionTopicText, isLowMoodForTopic, SESSION_TOPIC_MAX } from "../sessionTopics";

describe("session topics", () => {
  it("caps notes at 200 characters", () => {
    expect(SESSION_TOPIC_MAX).toBe(200);
    expect(buildSessionTopicText("a".repeat(250))).toHaveLength(200);
  });

  it("offers bring-to-session only for check-ins of 4/10 or lower", () => {
    expect(isLowMoodForTopic(4)).toBe(true);
    expect(isLowMoodForTopic(2)).toBe(true);
    expect(isLowMoodForTopic(6)).toBe(false);
    expect(isLowMoodForTopic(null)).toBe(false);
  });
});
