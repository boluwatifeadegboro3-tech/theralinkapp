import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

import { MomentCard } from "../MomentCard";

describe("MomentCard accessibility", () => {
  it("shows text saved by quick capture in reflection_text", () => {
    render(<MomentCard entry={{ id: "quick", moment_type: "quick_proud", reflection_text: "I asked for support.", created_at: new Date().toISOString() }} onOpen={vi.fn()} />);
    expect(screen.getByText("I asked for support.")).toBeInTheDocument();
    expect(screen.queryByText(/nothing was written down/i)).not.toBeInTheDocument();
  });

  it("has no axe violations for a flow-attributed entry", async () => {
    const { container } = render(
      <MomentCard
        entry={{
          id: "1",
          moment_type: "anxious",
          trigger_text: "an email from work",
          free_text: "felt anxious about the exam",
          helped_response: "better",
          created_at: new Date().toISOString(),
        }}
        onOpen={vi.fn()}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations for a Toolkit-originated entry with no flow label", async () => {
    const { container } = render(
      <MomentCard
        entry={{ id: "2", moment_type: null, trigger_text: null, free_text: null, helped_response: null, created_at: new Date().toISOString() }}
        onOpen={vi.fn()}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
