import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

import { RiskFlagsTab, riskFlagSource } from "../RiskFlagsTab";

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

describe("RiskFlagsTab", () => {
  const flags = [
    { reason: "Crisis language in Thera chat: hopeless", created_at: daysAgo(1) },
    { reason: "Crisis language in Thera chat: end it", created_at: daysAgo(10) },
    { reason: "Crisis language in client message: hurt myself", created_at: daysAgo(2) },
  ];

  it("has no axe violations with counts showing", async () => {
    const { container } = render(<RiskFlagsTab riskFlags={flags} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("shows counts by source and never the matched words", () => {
    render(<RiskFlagsTab riskFlags={flags} />);
    expect(screen.getByText("Crisis language in Thera chat")).toBeInTheDocument();
    expect(screen.getByText("Crisis language in client message")).toBeInTheDocument();
    expect(screen.queryByText(/hopeless|end it|hurt myself/)).not.toBeInTheDocument();
  });

  it("reduces a reason to its source", () => {
    expect(riskFlagSource("Crisis language in Thera chat: x, y")).toBe("Crisis language in Thera chat");
    expect(riskFlagSource(null)).toBe("Other");
  });
});
