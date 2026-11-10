import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/components/communication", () => ({
  ChatWindow: () => <div data-testid="chat-window" />,
}));
vi.mock("../ClientDetailOverview", () => ({
  ClientDetailOverview: () => <div data-testid="client-overview" />,
}));

import { ClientDetailPanel } from "../ClientDetailPanel";
import type { Client } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Jordan" },
  therapistClientId: "tc-1",
  hasRiskFlag: true,
  moodTrend: "down",
  lastCheckIn: { mood_int: 3, stress_int: 7, created_at: new Date().toISOString() },
};

describe("ClientDetailPanel accessibility", () => {
  it("has no axe violations on the Chat tab (switched from the default Overview tab)", async () => {
    const { container } = render(<ClientDetailPanel client={mockClient} onBack={vi.fn()} />);
    const chatTab = screen.getByRole("tab", { name: /chat/i });
    // Radix Tabs' default "automatic" activation mode switches on focus, not
    // click, so jsdom needs the focus event fired explicitly.
    fireEvent.focus(chatTab);
    fireEvent.click(chatTab);
    expect(await screen.findByTestId("chat-window")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
