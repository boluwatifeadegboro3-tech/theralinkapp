import { describe, it, expect } from "vitest";
import { entriesWithNumericMood, averageMood } from "../moodStats";

describe("entriesWithNumericMood", () => {
  it("excludes rows with a null mood_int (e.g. a Moment reflection)", () => {
    const rows = [
      { id: "1", mood_int: 7 },
      { id: "2", mood_int: null },
      { id: "3", mood_int: 4 },
    ];
    expect(entriesWithNumericMood(rows).map((r) => r.id)).toEqual(["1", "3"]);
  });

  it("returns an empty array when nothing has a numeric mood", () => {
    expect(entriesWithNumericMood([{ mood_int: null }, { mood_int: undefined }])).toEqual([]);
  });
});

describe("averageMood", () => {
  it("averages only the entries with a recorded mood", () => {
    // A naive reduce that coerces null to 0 would give (6+0+4)/3 = 3.33.
    // The correct answer excludes the null entry entirely: (6+4)/2 = 5.
    const rows = [{ mood_int: 6 }, { mood_int: null }, { mood_int: 4 }];
    expect(averageMood(rows)).toBe(5);
  });

  it("returns null rather than NaN when no entry has a mood", () => {
    expect(averageMood([{ mood_int: null }, { mood_int: null }])).toBeNull();
  });

  it("returns null for an empty list", () => {
    expect(averageMood([])).toBeNull();
  });
});
