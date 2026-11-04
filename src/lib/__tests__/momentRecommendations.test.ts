import { describe, it, expect } from "vitest";
import { getRecommendedActions } from "../momentRecommendations";
import { LIBRARY_GUIDES } from "@/config/libraryGuides";

describe("getRecommendedActions", () => {
  it("returns nothing for an empty or missing trigger", () => {
    expect(getRecommendedActions(undefined)).toEqual([]);
    expect(getRecommendedActions(null)).toEqual([]);
    expect(getRecommendedActions("   ")).toEqual([]);
  });

  it("returns nothing when the trigger matches no rule", () => {
    expect(getRecommendedActions("my cat knocked a plant over")).toEqual([]);
  });

  it("matches a sleep-related trigger to the sleep guide's own tool and guide link", () => {
    const actions = getRecommendedActions("couldn't sleep, lay awake for hours");
    const guide = LIBRARY_GUIDES.find((g) => g.id === "sleep")!;

    expect(actions).toHaveLength(2);
    expect(actions[0]).toMatchObject({ to: guide.tryIt!.to, rawLabel: guide.tryIt!.label });
    expect(actions[1]).toMatchObject({ to: "/library?guide=sleep", isLibraryGuide: true, guideTitle: guide.title });
  });

  it("matches a work/burnout-related trigger to the burnout-rest guide", () => {
    const actions = getRecommendedActions("work deadline tomorrow, feel exhausted");
    expect(actions.some((a) => a.to === "/library?guide=burnout-rest")).toBe(true);
  });

  it("matches a self-critical trigger to the self-compassion guide", () => {
    const actions = getRecommendedActions("I feel so stupid, I hate myself for this");
    expect(actions.some((a) => a.to === "/library?guide=self-compassion")).toBe(true);
  });

  it("is case-insensitive", () => {
    const actions = getRecommendedActions("PANIC and my CHEST TIGHT");
    expect(actions.some((a) => a.to === "/library?guide=anxiety-body")).toBe(true);
  });
});
