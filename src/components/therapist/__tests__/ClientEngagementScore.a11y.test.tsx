import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { ClientEngagementScore } from "../ClientEngagementScore";

describe("ClientEngagementScore accessibility", () => {
  it("has no axe violations with all metric progress bars populated", async () => {
    const { container } = render(
      <ClientEngagementScore
        checkInCount={5}
        targetCheckIns={7}
        completedAssignments={3}
        totalAssignments={4}
        modulesCompleted={6}
        daysActive={20}
      />,
    );
    expect(screen.getByText('Engagement Score')).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
