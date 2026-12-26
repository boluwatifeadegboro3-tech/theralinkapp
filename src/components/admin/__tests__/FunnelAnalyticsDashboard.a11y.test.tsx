import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const events = vi.hoisted(() => {
  const e = (event_name: string, anonymous_id: string, page_name?: string) => ({ event_name, anonymous_id, user_id: null, event_data: page_name ? { page_name } : {} });
  return [
    e("page_view", "a", "landing"), e("page_view", "a", "landing"), e("page_view", "b", "landing"), e("page_view", "c", "landing"), e("page_view", "d", "library"),
    e("signup_started", "a"), e("signup_started", "b"), e("signup_completed", "a"),
  ];
});
const reply = vi.hoisted(() => ({ error: null as unknown }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      const q: any = { then: (ok: any, no: any) => Promise.resolve({ data: reply.error ? null : events, error: reply.error }).then(ok, no) };
      for (const m of ["select", "in", "gte", "order", "range"]) q[m] = () => q;
      return q;
    },
  },
}));

import { FunnelAnalyticsDashboard } from "../FunnelAnalyticsDashboard";
import { countSteps } from "@/hooks/useAdminFunnelAnalytics";

describe("FunnelAnalyticsDashboard", () => {
  it("counts people, not page openings", () => {
    expect(countSteps(events)).toEqual({ visited: 3, started: 2, finished: 1 });
  });

  it("shows the three steps, with no axe violations", async () => {
    const { container } = render(<FunnelAnalyticsDashboard />);
    expect(await screen.findByText("Opened the front page")).toBeInTheDocument();
    expect(screen.getByText("Finished signing up")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("says when it could not be counted", async () => {
    reply.error = { message: "no" };
    render(<FunnelAnalyticsDashboard />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
