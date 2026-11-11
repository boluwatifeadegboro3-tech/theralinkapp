import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { settings: {} }, error: null }) }) }) }),
    rpc: () => Promise.resolve({ data: "tok_abc123", error: null }),
  },
}));

import { ClientsTab } from "../ClientsTab";
import type { Client } from "../types";

const clients: Client[] = [
  {
    id: "c1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    hasRiskFlag: true,
    therapistClientId: "tc-1",
  },
  {
    id: "c2",
    client_user_id: "u2",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Alex" },
    therapistClientId: "tc-2",
  },
];

const pendingInvitation = {
  id: "inv-1",
  invited_email: "sam@example.com",
  status: "pending",
  expires_at: new Date(Date.now() + 86400000).toISOString(),
  created_at: new Date().toISOString(),
  message: null,
};

describe("ClientsTab accessibility", () => {
  it("has no axe violations with a risk-flag client, a search query (clear button) and pending invites expanded", async () => {
    const { container } = render(
      <ClientsTab
        activeClients={clients}
        pendingClients={[]}
        pendingInvitations={[pendingInvitation]}
        therapistId="t1"
        onInviteClick={vi.fn()}
        onChat={vi.fn()}
        onVideo={vi.fn()}
        onRemoveClient={vi.fn()}
        onAssignExercise={vi.fn()}
        onOpenPrepInWorkspace={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText(/search clients/i), { target: { value: "Jordan" } });
    fireEvent.click(screen.getByRole("button", { name: /invitation awaiting/i }));
    expect(await screen.findByText("sam@example.com")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations with the sort control's options open", async () => {
    render(
      <ClientsTab
        activeClients={clients}
        pendingClients={[]}
        pendingInvitations={[]}
        therapistId="t1"
        onInviteClick={vi.fn()}
        onChat={vi.fn()}
        onVideo={vi.fn()}
        onRemoveClient={vi.fn()}
        onAssignExercise={vi.fn()}
        onOpenPrepInWorkspace={vi.fn()}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: /sort clients by/i });
    fireEvent.click(trigger);
    expect(await screen.findByRole("option", { name: /Risk severity/i })).toBeInTheDocument();

    // Radix's SelectContent is rendered through a portal straight to
    // document.body, outside the render container — so axe must scan that
    // panel directly (found via the trigger's aria-controls) rather than
    // `container`. Scanning the whole document.body here would also pull in
    // the rest of ClientsTab's pre-existing page markup, unrelated to this
    // sort control and out of scope for this change.
    const panel = document.getElementById(trigger.getAttribute("aria-controls") || "");
    expect(panel).toBeTruthy();
    const results = await axe(panel!);
    expect(results).toHaveNoViolations();
  });
});
