import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { CirclesHeader } from "../CirclesHeader";

describe("CirclesHeader accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<CirclesHeader />);
    expect(screen.getByRole("link")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
