import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

import { AnxietyCycleExplainer } from "../AnxietyCycleExplainer";

describe("AnxietyCycleExplainer accessibility", () => {
  it("has no axe violations with a cycle step expanded", async () => {
    const { container } = render(<AnxietyCycleExplainer />);

    // Open the collapsed "how it works" steps as well as a cycle step, so
    // both expandable sections' real content is on screen, not just the
    // collapsed defaults.
    fireEvent.click(screen.getByRole("button", { name: /how it works/i }));
    fireEvent.click(await screen.findByText(/1\./));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
