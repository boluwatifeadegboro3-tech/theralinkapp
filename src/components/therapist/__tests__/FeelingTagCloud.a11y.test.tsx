import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { FeelingTagCloud } from "../FeelingTagCloud";

describe("FeelingTagCloud accessibility", () => {
  it("has no axe violations with tags rendered as badges", async () => {
    const { container } = render(
      <FeelingTagCloud feelingTags={["anxious", "anxious", "hopeful", "tired"]} />,
    );
    expect(screen.getByText(/×2/)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
