import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }) }) },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { PendingClientCard } from "../PendingClientCard";
import type { Client } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "pending",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Sam" },
};

describe("PendingClientCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<PendingClientCard client={mockClient} />);
    expect(screen.getByText("Sam")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
