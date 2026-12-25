import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "profiles") {
        return { update: () => ({ eq: () => ({ is: () => Promise.resolve({ error: null }) }) }) };
      }
      if (table === "therapist_availability_slots") {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                order: () =>
                  Promise.resolve({
                    data: [{ id: "s1", day_of_week: 1, start_time: "09:00", end_time: "17:00", is_active: true }],
                    error: null,
                  }),
              }),
            }),
          }),
        };
      }
      return {
        select: () => ({
          in: () => ({
            order: () =>
              Promise.resolve({
                data: [
                  {
                    id: "r1",
                    therapist_client_id: "tc-1",
                    requested_by: "u1",
                    proposed_time: new Date(Date.now() + 86400000).toISOString(),
                    status: "pending",
                    client_note: "Prefer mornings",
                    created_at: new Date().toISOString(),
                  },
                  {
                    id: "r2",
                    therapist_client_id: "tc-1",
                    requested_by: "u1",
                    proposed_time: new Date(Date.now() - 86400000).toISOString(),
                    status: "confirmed",
                    client_note: null,
                    created_at: new Date().toISOString(),
                  },
                ],
                error: null,
              }),
          }),
        }),
      };
    },
  },
}));

import { TherapistAvailabilityManager } from "../TherapistAvailabilityManager";
import type { Client } from "../types";

const clients: Client[] = [
  {
    id: "c1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    therapistClientId: "tc-1",
  },
];

describe("TherapistAvailabilityManager accessibility", () => {
  it("has no axe violations with a slot, a pending request and a past request listed", async () => {
    const { container, getByText } = render(
      <TherapistAvailabilityManager activeClients={clients} onNavigate={vi.fn()} />,
    );
    await waitFor(() => expect(getByText(/prefer mornings/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
