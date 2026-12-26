import { beforeEach, describe, it, expect, vi } from "vitest";
import { useState } from "react";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const user = vi.hoisted(() => ({ id: "admin-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }), toast: vi.fn() }));

const at = "2026-01-02T00:00:00Z";
const tables: Record<string, unknown[]> = {
  support_tickets: [
    { id: "tk1", user_id: "u1", subject: "Cannot open my sessions", category: "billing", status: "open", updated_at: at },
    { id: "tk2", user_id: "u1", subject: "Old question", category: "other", status: "resolved", updated_at: at },
  ],
  support_ticket_messages: [{ id: "m1", sender_role: "user", body: "I was charged twice.", created_at: at }],
  profiles: [{ id: "u1", email: "u1@example.com", nickname: "User One" }],
};
let broken = "";
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const q: any = { then: (ok: any, no: any) => Promise.resolve(table === broken ? { data: null, error: { message: "no" } } : { data: tables[table], error: null }).then(ok, no) };
      for (const m of ["select", "order", "in", "eq", "update", "insert", "single"]) q[m] = () => q;
      return q;
    },
  },
}));

import { SupportTicketsTab } from "../SupportTicketsTab";

function Screen() {
  const [id, setId] = useState<string | null>(null);
  return <><button type="button" onClick={() => setId(null)}>step back</button><SupportTicketsTab openId={id} onOpen={setId} /></>;
}

describe("SupportTicketsTab", () => {
  beforeEach(() => { broken = ""; });

  it("names the person, opens the conversation and keeps a half-written reply, with no axe violations", async () => {
    const { container } = render(<Screen />);
    fireEvent.click(await screen.findByRole("button", { name: /Cannot open my sessions.*User One/ }));
    expect(screen.queryByText("Old question")).not.toBeInTheDocument();
    expect(await screen.findByText("I was charged twice.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Reply"), { target: { value: "We are looking" } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByText("step back"));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(await screen.findByRole("button", { name: /Cannot open my sessions/ }));
    expect(screen.getByLabelText("Reply")).toHaveValue("We are looking");
  });

  it("says when the messages could not be read instead of showing none", async () => {
    broken = "support_tickets";
    render(<Screen />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Nobody is waiting.")).not.toBeInTheDocument();
  });
});
