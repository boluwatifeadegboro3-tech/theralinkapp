import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

import { WindowOfToleranceExplainer } from "../WindowOfToleranceExplainer";

describe("WindowOfToleranceExplainer accessibility", () => {
  // No accordion, tabs, or "show more" controls here — all three zones and
  // the key takeaway render unconditionally, so the default render already
  // shows every control and all of this component's real content.
  it("has no axe violations on render", async () => {
    const { container } = render(<WindowOfToleranceExplainer />);
    await screen.findByText("Window of Tolerance");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
