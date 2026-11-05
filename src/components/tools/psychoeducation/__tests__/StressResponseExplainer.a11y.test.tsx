import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

import { StressResponseExplainer } from "../StressResponseExplainer";

describe("StressResponseExplainer accessibility", () => {
  it("has no axe violations with a response's signs expanded", async () => {
    const { container } = render(<StressResponseExplainer />);
    fireEvent.click(screen.getByText("Fight"));
    await screen.findByText(/Clenched jaw or fists/);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
