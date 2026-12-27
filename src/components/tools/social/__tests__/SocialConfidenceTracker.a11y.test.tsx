import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added
// alongside an outcome + reflection on an existing challenge doesn't
// introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/intelligence", () => ({ triggerIntelligenceUpdate: vi.fn() }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () => ({
              limit: () =>
                Promise.resolve({
                  data: [
                    {
                      id: "challenge-1",
                      entry_data: { description: "Say hi to a new coworker", difficulty: 4, outcome: null, reflection: "" },
                      created_at: new Date().toISOString(),
                    },
                    {
                      id: "newer-plan",
                      entry_data: { answers: { fear: "I will go red" }, state: {} },
                      created_at: new Date().toISOString(),
                    },
                  ],
                  error: null,
                }),
            }),
          }),
        }),
      }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { SocialConfidenceTracker } from "../SocialConfidenceTracker";

describe("SocialConfidenceTracker accessibility", () => {
  it("has no axe violations once an outcome and reflection are set", async () => {
    const { container } = render(<SocialConfidenceTracker />);
    fireEvent.click(await screen.findByText("Say hi to a new coworker"));
    fireEvent.click(screen.getByText("Did it"));
    fireEvent.change(screen.getByPlaceholderText("What happened? What did you notice?"), {
      target: { value: "Felt awkward but it went fine" },
    });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("leaves out plans from the newer exercise, whose words a tap here would erase", async () => {
    render(<SocialConfidenceTracker />);
    await screen.findByText("Say hi to a new coworker");
    expect(screen.getByText("0/1 done")).toBeInTheDocument();
  });
});
