import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added to
// this shared worksheet -- which renders Opposite Action Planner, Values
// Compass, and Joy Menu -- doesn't introduce an axe violation once it's
// actually showing (the last step, with text typed in), not just at rest.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));

import { GuidedWorksheet } from "../GuidedWorksheet";

const config = {
  toolType: "test_worksheet",
  title: "Test worksheet",
  summary: "A one-field worksheet for the a11y check.",
  howTo: ["Write a few words."],
  fields: [{ id: "only", label: "How are you feeling?" }],
};

describe("GuidedWorksheet accessibility", () => {
  it("has no axe violations once the Save-as-Moment button is showing", async () => {
    const { container } = render(<GuidedWorksheet config={config} />);
    fireEvent.change(screen.getByPlaceholderText("Write a few words…"), { target: { value: "A bit calmer than this morning" } });
    expect(await screen.findByText("Turn into a Moment reflection")).toBeInTheDocument();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
