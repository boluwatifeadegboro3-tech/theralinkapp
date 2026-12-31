import { beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const db = vi.hoisted(() => ({ slots: [] as unknown[], error: null as unknown, tables: [] as string[] }));
const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      db.tables.push(table);
      if (table === "profiles") {
        return { update: () => ({ eq: () => ({ is: () => Promise.resolve({ error: null }) }) }) };
      }
      const rows = { order: () => ({ order: () => Promise.resolve({ data: db.error ? null : db.slots, error: db.error }) }) };
      return { select: () => ({ eq: () => rows }) };
    },
  },
}));

import { TherapistAvailabilityManager } from "../TherapistAvailabilityManager";

describe("TherapistAvailabilityManager", () => {
  beforeEach(() => { db.slots = []; db.error = null; db.tables = []; });

  it("lists saved hours with no axe violations", async () => {
    db.slots = [{ id: "s1", day_of_week: 1, start_time: "09:00", end_time: "17:00", is_active: true }];
    const { container } = render(<TherapistAvailabilityManager />);
    expect(await screen.findByText("09:00–17:00")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("only asks for hours, and leaves session requests to their own page", async () => {
    const { container } = render(<TherapistAvailabilityManager />);
    expect(await screen.findByText("No hours yet")).toBeInTheDocument();
    expect(screen.getByText("Clients can ask for any hour inside these times.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    expect(db.tables).not.toContain("session_requests");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("never says there are no hours when they could not be read", async () => {
    db.error = { message: "offline" };
    render(<TherapistAvailabilityManager />);
    expect(await screen.findByRole("button", { name: /try again/i })).toBeInTheDocument();
    expect(screen.queryByText("No hours yet")).not.toBeInTheDocument();
  });
});
