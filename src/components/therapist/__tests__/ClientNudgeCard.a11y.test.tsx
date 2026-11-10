import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));

import { ClientNudgeCard } from "../ClientNudgeCard";
import type { Client, CheckIn } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Jordan" },
  therapistClientId: "tc-1",
};

const checkIns: CheckIn[] = [
  {
    id: "ci1",
    mood_int: 2,
    stress_int: 9,
    created_at: new Date().toISOString(),
  },
];

describe("ClientNudgeCard accessibility", () => {
  it("has no axe violations with a trigger-suggested nudge pre-filled", async () => {
    const { container } = render(<ClientNudgeCard client={mockClient} checkIns={checkIns} />);
    expect(screen.getByRole("button", { name: /send nudge/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
