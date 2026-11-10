import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { TourReplayCard } from "../TourReplayCard";

describe("TourReplayCard accessibility", () => {
  it("has no axe violations for the therapist-audience copy branch", async () => {
    const { container } = render(<TourReplayCard audience="therapist" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
