import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
const tables = vi.hoisted(() => ({ read: [] as string[] }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));

const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const rows: Record<string, unknown[]> = {
  therapist_shared_check_ins: [
    { user_id: "u1", created_at: day(1), mood_int: 2, stress_int: 8 },
    { user_id: "u1", created_at: day(2), mood_int: 3, stress_int: 8 },
    { user_id: "u1", created_at: day(9), mood_int: 6, stress_int: 4 },
  ],
  therapist_assignments: [],
  risk_flags: [{ user_id: "u1" }],
};
// A chainable query stub: every filter returns itself, awaiting resolves the table's rows.
function query(table: string) {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "in", "eq", "gte", "limit", "order"]) q[m] = () => q;
  q.then = (resolve: (v: unknown) => void) => resolve({ data: rows[table] ?? [], error: null });
  return q;
}
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => { tables.read.push(table); return { ...query(table), insert: () => Promise.resolve({ error: null }) }; },
  },
}));

import { TherapistInsightsView } from "../TherapistInsightsView";
import type { Client } from "../types";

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
];

describe("TherapistInsightsView", () => {
  it("shows what's changing from shared data only, with no axe violations", async () => {
    const { container } = render(<TherapistInsightsView activeClients={clients} />);
    await waitFor(() => expect(screen.getByText('Unresolved safety flags: 1')).toBeInTheDocument());
    expect(screen.queryByText(/mood|stress|hard days/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open client/ })).toHaveAttribute("href", "/therapist?tab=workspace&client=u1");
    expect(tables.read).not.toContain("ai_insights");
    expect(await axe(container)).toHaveNoViolations();
  });
});
