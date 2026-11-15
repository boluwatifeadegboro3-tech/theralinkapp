import { describe, it, expect } from "vitest";
import { findGuideForTool, LIBRARY_GUIDES } from "../libraryGuides";

// Toolkit -> Library direct link: findGuideForTool is the reverse of each
// guide's own tryIt link, used by AllToolsHub.tsx to show "Read the
// Library guide" inside an open Toolkit exercise.
describe("findGuideForTool", () => {
  it("finds the guide whose tryIt points at a given ?tool= id", () => {
    const guide = findGuideForTool("thought-challenge");
    expect(guide?.id).toBe("thinking-traps");
  });

  it("resolves every guide's own tryIt tool id back to itself", () => {
    for (const guide of LIBRARY_GUIDES) {
      if (!guide.tryIt) continue;
      const match = guide.tryIt.to.match(/[?&]tool=([a-z-]+)/) ?? (guide.id === "big-emotions" ? ["", "tipp"] : null);
      if (!match) continue;
      expect(findGuideForTool(match[1])?.id).toBe(guide.id);
    }
  });

  it("handles the TIPP special case (guide links to /tools/tipp, not ?tool=)", () => {
    expect(findGuideForTool("tipp")?.id).toBe("big-emotions");
  });

  it("returns undefined for a tool id with no matching guide", () => {
    expect(findGuideForTool("focus-block")).toBeUndefined();
  });
});

describe("new guides", () => {
  it("links the procrastination guide from the micro-goals exercise", () => {
    expect(findGuideForTool("micro-goals")?.id).toBe("procrastination");
  });
});
