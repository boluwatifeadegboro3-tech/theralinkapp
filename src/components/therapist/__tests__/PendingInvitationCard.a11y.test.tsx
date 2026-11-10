import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }) }),
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    functions: { invoke: vi.fn() },
  },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { PendingInvitationCard } from "../PendingInvitationCard";
import type { PendingInvitationRow } from "../PendingInvitationCard";

const invitation: PendingInvitationRow = {
  id: "inv-1",
  invited_email: "jordan@example.com",
  status: "pending",
  expires_at: new Date(Date.now() + 86400000 * 3).toISOString(),
  created_at: new Date().toISOString(),
  message: null,
  token: "abc123",
};

describe("PendingInvitationCard accessibility", () => {
  it("has no axe violations with the resend/copy-link/cancel action row showing", async () => {
    const { container } = render(<PendingInvitationCard invitation={invitation} />);
    expect(screen.getByRole("button", { name: /resend/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy link/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
