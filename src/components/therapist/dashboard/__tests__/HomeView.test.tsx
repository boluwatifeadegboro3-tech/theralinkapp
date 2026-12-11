import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, profile: { nickname: "Dr. Smith" } }) }));

const insertMock = vi.hoisted(() => vi.fn().mockResolvedValue({ data: null, error: null }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "therapist_quick_notes") {
        return { insert: insertMock };
      }
      const chain: any = {
        select: (...args: any[]) => {
          if (table === "client_requests" && args[1]?.count) {
            return { eq: () => ({ eq: () => Promise.resolve({ count: 0, error: null }) }) };
          }
          return chain;
        },
        eq: () => chain,
        gte: () => chain,
        lte: () => chain,
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        order: () => Promise.resolve({ data: [], error: null }),
      };
      return chain;
    },
    rpc: () => Promise.resolve({ data: [], error: null }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: vi.fn(),
  },
}));

import { HomeView } from "../HomeView";
import type { Client, Assignment } from "../../types";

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
const assignments: Assignment[] = [];

describe("HomeView quick-note client picker (combobox)", () => {
  it("searches the client list and keeps the existing 'select sets up the note' behavior", async () => {
    render(
      <HomeView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={0}
        onSelectClient={vi.fn()}
        onInviteClick={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getByText(/quick note/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /quick note/i }));

    // Closed combobox shows the placeholder, not a native <select>.
    const trigger = screen.getByRole("combobox", { name: /select a client/i });
    expect(trigger).toHaveTextContent(/select a client/i);

    fireEvent.click(trigger);
    fireEvent.change(await screen.findByPlaceholderText(/search clients/i), { target: { value: "Alex" } });

    // Search narrows the combobox's own list (scoped via its listbox role,
    // since "Alex"/"Jordan" can also appear elsewhere on the dashboard, e.g.
    // ClientTriageList): Jordan is filtered out, Alex remains.
    const listbox = screen.getByRole("listbox");
    expect(within(listbox).getByText("Alex")).toBeInTheDocument();
    expect(within(listbox).queryByText("Jordan")).not.toBeInTheDocument();

    fireEvent.click(within(listbox).getByText("Alex"));

    // Selecting a client sets up the quick note for that client (trigger now
    // reflects the pick) and closes the popover.
    expect(trigger).toHaveTextContent("Alex");
    expect(screen.queryByPlaceholderText(/search clients/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/capture an observation/i), {
      target: { value: "Doing well this week." },
    });
    fireEvent.click(screen.getByRole("button", { name: /save note/i }));

    await waitFor(() =>
      expect(insertMock).toHaveBeenCalledWith(
        expect.objectContaining({ client_id: "u2", note_content: "Doing well this week." }),
      ),
    );
  });

  it("shows an empty state in the combobox when no client matches the search", async () => {
    render(
      <HomeView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={0}
        onSelectClient={vi.fn()}
        onInviteClick={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getByText(/quick note/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /quick note/i }));
    fireEvent.click(screen.getByRole("combobox", { name: /select a client/i }));
    fireEvent.change(await screen.findByPlaceholderText(/search clients/i), { target: { value: "Nobody" } });

    expect(await screen.findByText(/no clients found/i)).toBeInTheDocument();
  });
});
