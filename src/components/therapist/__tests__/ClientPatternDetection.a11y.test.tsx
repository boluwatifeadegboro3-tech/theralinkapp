import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { ClientPatternDetection } from "../ClientPatternDetection";

const checkIns = Array.from({ length: 8 }, (_, i) => ({
  mood_int: i % 2 === 0 ? 8 : 3,
  stress_int: i % 2 === 0 ? 2 : 9,
  feeling_tags: i % 2 === 0 ? ["calm"] : ["anxious", "overwhelmed"],
  created_at: new Date(Date.now() - i * 86400000).toISOString(),
}));

describe("ClientPatternDetection accessibility", () => {
  it("has no axe violations once patterns/insights are shown (enough check-ins)", async () => {
    const { container } = render(
      <ClientPatternDetection checkIns={checkIns} clientName="Jordan" />,
    );
    expect(screen.getByText(/pattern/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
