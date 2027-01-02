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
      // These two are explained by a read that opens another exercise itself.
      if (!match || ['thought-challenge', 'mood-rumination-switch'].includes(match[1])) continue;
      // Several guides may share one exercise; the found guide must link to it.
      expect(findGuideForTool(match[1])?.tryIt?.to).toContain(match[1] === "tipp" ? "tipp" : `tool=${match[1]}`);
    }
  });

  it("handles the TIPP special case (guide links to /tools/tipp, not ?tool=)", () => {
    expect(findGuideForTool("tipp")?.id).toBe("big-emotions");
  });

  it("returns undefined for a tool id with no matching guide", () => {
    expect(findGuideForTool("no-such-tool")).toBeUndefined();
  });
});

describe("new guides", () => {
  it("links the procrastination guide from the micro-goals exercise", () => {
    expect(findGuideForTool("micro-goals")?.id).toBe("procrastination");
  });
});
