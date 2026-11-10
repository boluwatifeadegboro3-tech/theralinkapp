import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "admin-1" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const ticket = {
  id: "tk1",
  user_id: "u1",
  subject: "Cannot access my sessions",
  category: "billing",
  status: "open" as const,
  updated_at: new Date().toISOString(),
};
const message = { id: "m1", sender_role: "user" as const, body: "I was charged twice.", created_at: new Date().toISOString() };

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "support_tickets") {
        return { select: () => ({ order: () => Promise.resolve({ data: [ticket], error: null }) }) };
      }
      if (table === "support_ticket_messages") {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                then: (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [message], error: null }).then(resolve),
              }),
            }),
          }),
        };
      }
      return { select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) };
    },
  },
}));

import { SupportTicketsTab } from "../SupportTicketsTab";

describe("SupportTicketsTab accessibility", () => {
  it("has no axe violations with a ticket selected and its thread loaded", async () => {
    const { container } = render(
      <SupportTicketsTab profiles={[{ id: "u1", email: "u1@example.com", nickname: "User One" }]} />
    );

    await screen.findByText("Cannot access my sessions");
    fireEvent.click(screen.getByText("Cannot access my sessions"));
    await waitFor(() => expect(screen.getByText("I was charged twice.")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
