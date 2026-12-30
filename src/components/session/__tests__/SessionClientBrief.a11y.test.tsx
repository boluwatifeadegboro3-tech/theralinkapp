import { describe, it, expect, vi, beforeEach } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

const db = vi.hoisted(() => ({
  flags: { data: [] as unknown[], error: null as unknown },
  topics: [] as unknown[],
  practices: [] as unknown[],
  insert: null as null | ((row: unknown) => Promise<{ error: null }>),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () => Promise.resolve(db.flags),
    from: (table: string) => {
      const result = { data: table === "session_agenda_items" ? db.topics : db.practices, error: null };
      const q: Record<string, unknown> = { then: (ok: (v: unknown) => unknown) => Promise.resolve(result).then(ok), insert: (row: unknown) => db.insert!(row) };
      for (const step of ["select", "eq", "order", "limit"]) q[step] = () => q;
      return q;
    },
  },
}));

import { SessionClientBrief } from "../SessionClientBrief";

const show = () => render(<SessionClientBrief clientUserId="client-1" clientName="Sam" connectionId="tc-1" />);

describe("SessionClientBrief", () => {
  beforeEach(() => {
    db.flags = { data: [], error: null };
    db.topics = [{ id: "t1", text: "Why Sunday evenings feel so heavy" }];
    db.practices = [{ id: "p1", title: "Worry time", status: "completed" }];
    db.insert = vi.fn(() => Promise.resolve({ error: null }));
  });

  it("shows topics, practices and a note, saves the note and links to the client's page", async () => {
    const { container } = show();
    expect(await screen.findByText("Why Sunday evenings feel so heavy")).toBeInTheDocument();
    expect(screen.getByText("Worry time")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the full page for Sam" })).toHaveAttribute("href", "/therapist?tab=workspace&client=client-1");
    fireEvent.change(screen.getByRole("textbox", { name: "Quick note" }), { target: { value: "Slept better" } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Save note" }));
    await waitFor(() => expect(db.insert).toHaveBeenCalledWith(expect.objectContaining({ client_id: "client-1", note_content: "Slept better" })));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Quick note" })).toHaveValue(""));
  });

  it("leaves out empty parts", async () => {
    db.topics = []; db.practices = [];
    const { container } = show();
    await waitFor(() => expect(container.querySelector("[aria-busy]")).toBeNull());
    expect(screen.queryByText("Topics to talk about")).toBeNull();
    expect(screen.queryByText("Practices you sent")).toBeNull();
  });

  it("shows open safety flags, and says so when they could not be read", async () => {
    db.flags = { data: [{ id: "f1", reason: "Said they feel hopeless", resolved: false, created_at: "2026-12-20T10:00:00Z" }, { id: "f2", reason: "Old one", resolved: true, created_at: "2026-11-20T10:00:00Z" }], error: null };
    const first = show();
    expect(await screen.findByText("Said they feel hopeless")).toBeInTheDocument();
    expect(screen.queryByText("Old one")).toBeNull();
    expect(await axe(first.container)).toHaveNoViolations();
    first.unmount();
    db.flags = { data: [], error: { message: "down" } };
    show();
    expect(await screen.findByText(/Do not read it as all clear/)).toBeInTheDocument();
  });
});
