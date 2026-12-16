import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";
import { fireEvent } from "@testing-library/react";
import { vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        order: () => chain,
        limit: () => chain,
        maybeSingle: () => Promise.resolve({
          data: {
            client_age: 34,
            presenting_concerns: "Work stress, lying awake most nights.",
            relevant_history: null,
            current_medications: "None",
            safety_considerations: "No current concerns.",
            goals_for_therapy: "Sleep through the night.",
            submitted_at: "2026-12-01T10:00:00Z",
          },
          error: null,
        }),
      };
      return chain;
    },
  },
}));

import { WorkspaceIntakeCard } from "../WorkspaceIntakeCard";

describe("WorkspaceIntakeCard", () => {
  it("is folded until opened, then shows the answers with no axe violations", async () => {
    const { container } = render(<WorkspaceIntakeCard clientUserId="c1" clientName="Jordan" />);
    await waitFor(() => expect(screen.getByText("About Jordan")).toBeInTheDocument());
    fireEvent.click(screen.getByText("About Jordan"));
    expect(screen.getByText("Work stress, lying awake most nights.")).toBeInTheDocument();
    expect(screen.getByText("Not answered")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
