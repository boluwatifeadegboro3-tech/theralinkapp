import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { ClientTimeline } from "../ClientTimeline";

describe("ClientTimeline accessibility", () => {
  it("has no axe violations with events rendered (not the empty state)", async () => {
    const { container } = render(
      <ClientTimeline
        events={[
          { id: "1", type: "joined", title: "Joined Theralink", date: new Date() },
          { id: "2", type: "risk_flag", title: "Risk flag raised", date: new Date(), details: "High stress" },
          { id: "3", type: "milestone", title: "Completed first module", date: new Date() },
        ]}
      />,
    );
    expect(screen.getByText("Joined Theralink")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
