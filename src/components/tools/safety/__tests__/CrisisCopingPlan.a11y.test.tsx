import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
const saved = vi.hoisted(() => ({ rows: [] as unknown[] }));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: (row: unknown) => { saved.rows.push(row); return Promise.resolve({ error: null }); } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }),
      }),
    }),
  },
}));

import { readLocalCrisisPlan } from "@/lib/crisisPlan";
import { CrisisCopingPlan } from "../CrisisCopingPlan";

describe("CrisisCopingPlan", () => {
  it("goes one part at a time, keeps each on the device, then shows the whole plan, without violations", async () => {
    localStorage.clear();
    const { container } = render(<CrisisCopingPlan />);
    fireEvent.click(await screen.findByRole("button", { name: "Begin" }));
    const input = await screen.findByPlaceholderText(/Difficulty sleeping/i);
    fireEvent.change(input, { target: { value: "Not answering calls" } });
    fireEvent.click(screen.getByRole("button", { name: /^Add to/ }));
    await screen.findByText("Not answering calls");
    // Typed but not added is kept too.
    fireEvent.change(input, { target: { value: "Not sleeping" } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(readLocalCrisisPlan("test-user")?.plan.warningSignals).toEqual(["Not answering calls", "Not sleeping"]);
    for (let i = 0; i < 6; i++) fireEvent.click(await screen.findByRole("button", { name: "Next" }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Save safety plan" }));
    expect(await screen.findByText("Not sleeping")).toBeInTheDocument();
    expect(saved.rows).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
