import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { settings: {} }, error: null }) }) }), update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }) }) },
}));

import { ClientCard } from "../ClientCard";
import type { Client } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Jordan" },
  hasRiskFlag: true,
  moodTrend: "up",
  therapistClientId: "tc-1",
  lastCheckIn: { mood_int: 8, stress_int: 2, created_at: new Date().toISOString() },
};

describe("ClientCard accessibility", () => {
  it("has no axe violations in its default list-row state (actions menu closed)", async () => {
    const { container } = render(
      <ClientCard client={mockClient} onRemoveClient={vi.fn()} onAssignExercise={vi.fn()} onGeneratePrep={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: /more actions/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations with the remove-client confirmation dialog open", async () => {
    const { container } = render(
      <ClientCard client={mockClient} onRemoveClient={vi.fn()} onAssignExercise={vi.fn()} onGeneratePrep={vi.fn()} />,
    );
    // Radix's DropdownMenuTrigger opens on pointerdown, not click.
    fireEvent.pointerDown(screen.getByRole("button", { name: /more actions/i }), { button: 0 });
    fireEvent.click(await screen.findByText(/remove client/i));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
