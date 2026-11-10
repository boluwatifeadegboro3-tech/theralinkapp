import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { LocationSection } from "../LocationSection";

describe("LocationSection accessibility", () => {
  it("has no axe violations with a real country and timezone selected", async () => {
    const { container } = render(
      <LocationSection
        country="United States"
        timezone="America/New_York"
        onCountryChange={vi.fn()}
        onTimezoneChange={vi.fn()}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
