import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { BetweenSessionActivity } from "../BetweenSessionActivity";
import type { Assignment } from "../types";

const assignments: Assignment[] = [
  {
    id: "a1",
    client_id: "c1",
    assignment_type: "worksheet",
    title: "Thought record",
    instructions: null,
    due_date: new Date(Date.now() - 86400000).toISOString(),
    status: "assigned",
    created_at: new Date().toISOString(),
    client: { nickname: "Jordan" },
  },
  {
    id: "a2",
    client_id: "c2",
    assignment_type: "worksheet",
    title: "Gratitude journal",
    instructions: null,
    due_date: null,
    status: "completed",
    created_at: new Date().toISOString(),
    client: { nickname: "Alex" },
  },
];

describe("BetweenSessionActivity accessibility", () => {
  it("has no axe violations with assignments listed (stats + list rows)", async () => {
    const { container } = render(<BetweenSessionActivity assignments={assignments} />);
    expect(screen.getByText("Thought record")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
