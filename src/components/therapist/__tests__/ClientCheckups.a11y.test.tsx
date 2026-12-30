import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
const db = vi.hoisted(() => ({ rows: [] as unknown[], error: null as unknown, rpc: {} as Record<string, { data: unknown; error: unknown }> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (fn: string) => Promise.resolve(db.rpc[fn] ?? { data: [], error: null }),
    from: () => {
      const q: Record<string, unknown> = { then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: db.rows, error: db.error }).then(ok) };
      for (const step of ["select", "eq", "in", "order"]) q[step] = () => q;
      return q;
    },
  },
}));

import { ClientCheckups } from "../ClientCheckups";
import { ClientHelpAndSteps } from "../ClientHelpAndSteps";

const phq = (id: string, total: number, last: number, at: string) => ({
  id, user_id: "u1", assessment_type: "phq9", total_score: total, severity: "moderate", responses: [1, 1, 1, 1, 1, 1, 1, 1, last], created_at: at,
});

describe("ClientCheckups", () => {
  beforeEach(() => { db.rows = []; db.error = null; db.rpc = {}; });

  it("shows the latest score, says a self-harm answer before opening, and opens to the answers", async () => {
    db.rows = [phq("a", 12, 1, "2026-12-01T10:00:00Z"), phq("b", 15, 0, "2026-11-01T10:00:00Z")];
    const { container } = render(<ClientCheckups clientId="u1" />);
    const row = await screen.findByRole("button", { name: /12 of 27/ });
    expect(row).toHaveTextContent(/Reported thoughts of death or of hurting themselves/);
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByText(/15 of 27/, {}, { timeout: 8000 })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  }, 15000);

  it("says when none are shared, and never says that when the read failed", async () => {
    const first = render(<ClientCheckups clientId="u1" />);
    expect(await screen.findByText("None shared yet")).toBeInTheDocument();
    first.unmount();
    db.error = { message: "down" };
    render(<ClientCheckups clientId="u1" />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("None shared yet")).toBeNull();
  });
});

describe("ClientHelpAndSteps", () => {
  it("shows what they want help with and whether each step helped, and nothing when both are empty", async () => {
    db.rpc = {
      get_client_profile_for_therapist: { data: [{ life_experiences: [], custom_focus_areas: ["Sleeping after late shifts"] }], error: null },
      get_client_action_completions_for_therapist: { data: [{ id: "s", action_title: "Walk before lunch", completed_at: "2026-12-01T10:00:00Z", found_helpful: true }], error: null },
    };
    const { container, unmount } = render(<ClientHelpAndSteps clientId="u1" />);
    fireEvent.click(await screen.findByText("What they want help with"));
    fireEvent.click(screen.getByText("Steps they finished"));
    expect(screen.getByText("Sleeping after late shifts")).toBeInTheDocument();
    expect(screen.getByText("Helped")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    db.rpc = {};
    const empty = render(<ClientHelpAndSteps clientId="u1" />);
    await new Promise((r) => setTimeout(r, 20));
    expect(empty.container.querySelector("details")).toBeNull();
  });
});
