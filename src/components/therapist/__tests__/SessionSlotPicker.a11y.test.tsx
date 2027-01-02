import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "client-1" }));
const fee = vi.hoisted(() => ({ value: { amount: 0, currency: "gbp", chargeable: false } }));
vi.mock("@/hooks/useSavedSessionFee", () => ({ useSavedSessionFee: () => ({ fee: fee.value, loading: false, failed: false, reload: vi.fn() }) }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: { therapist_user_id: "t-1" }, error: null }),
          eq: () => ({
            gt: () => ({
              order: () =>
                Promise.resolve({
                  data: [
                    {
                      id: "p1",
                      slot_1: new Date(Date.now() + 86400000).toISOString(),
                      slot_2: new Date(Date.now() + 2 * 86400000).toISOString(),
                      slot_3: null,
                      duration_minutes: 50,
                      message: "Looking forward to it",
                      status: "pending",
                      created_at: new Date().toISOString(),
                      therapist_client_id: "tc-1",
                    },
                  ],
                  error: null,
                }),
            }),
          }),
        }),
      }),
    }),
  },
}));

import { SessionSlotPicker } from "../SessionSlotPicker";

describe("SessionSlotPicker accessibility", () => {
  it("has no axe violations with pending slot proposals listed", async () => {
    const { container } = render(
      <SessionSlotPicker therapistClientId="tc-1" />,
    );
    expect(await screen.findAllByRole("button", { name: /accept/i })).toHaveLength(2);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
