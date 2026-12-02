import { describe, it, expect, vi, beforeEach } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "u1" }, loading: false }) }));

const update = vi.hoisted(() => vi.fn());
const rows = vi.hoisted(() => ({ data: [{ id: "c1", action_title: "Take a 10-minute walk" }] as { id: string; action_title: string }[] }));
vi.mock("@/integrations/supabase/client", () => {
  const select: Record<string, unknown> = {};
  for (const m of ["select", "eq", "is", "gte", "lt", "order"]) select[m] = () => select;
  select.limit = async () => ({ data: rows.data, error: null });
  return {
    supabase: {
      from: () => ({
        ...select,
        update: (patch: unknown) => {
          update(patch);
          const chain = { eq: () => chain, then: (res: (v: unknown) => void) => res({ error: null }) };
          return chain;
        },
      }),
    },
  };
});

import { YesterdayStepCheck } from "../YesterdayStepCheck";

describe("YesterdayStepCheck", () => {
  beforeEach(() => { update.mockClear(); localStorage.clear(); });

  it("asks whether a recent step helped and saves the answer", async () => {
    const { container } = render(<YesterdayStepCheck />);
    expect(await screen.findByRole("heading", { name: /Take a 10-minute walk/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Not really" }));
    await waitFor(() => expect(update).toHaveBeenCalledWith({ found_helpful: false }));
    expect(await screen.findByRole("status")).toHaveTextContent(/tomorrow's steps/i);
  });

  it("'Not now' hides it without saving an answer", async () => {
    render(<YesterdayStepCheck />);
    fireEvent.click(await screen.findByRole("button", { name: "Not now" }));
    expect(update).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("shows nothing when there is no unanswered step", async () => {
    rows.data = [];
    const { container } = render(<YesterdayStepCheck />);
    await waitFor(() => expect(container.textContent).toBe(""));
    rows.data = [{ id: "c1", action_title: "Take a 10-minute walk" }];
  });
});
