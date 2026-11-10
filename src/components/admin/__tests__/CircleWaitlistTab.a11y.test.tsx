import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

function makeBuilder(data: unknown[]) {
  const builder: any = {};
  ["select", "in", "order", "limit", "eq"].forEach((method) => {
    builder[method] = () => builder;
  });
  builder.then = (resolve: (v: { data: unknown[]; error: null }) => unknown) =>
    Promise.resolve({ data, error: null }).then(resolve);
  return builder;
}

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "circles") return makeBuilder([{ id: "c1", title: "Anxiety Circle", topic: "Anxiety", max_size: 10 }]);
      if (table === "circle_members") return makeBuilder([{ id: "w1", user_id: "u1", joined_at: new Date().toISOString() }]);
      if (table === "profiles") return makeBuilder([{ id: "u1", nickname: "Waiting User" }]);
      return makeBuilder([]);
    },
    rpc: vi.fn().mockResolvedValue({ data: [{ circle_id: "c1", active_count: 10, waitlist_count: 1 }], error: null }),
  },
}));

import { CircleWaitlistTab } from "../CircleWaitlistTab";

describe("CircleWaitlistTab accessibility", () => {
  it("has no axe violations with the waitlist expanded and a waitlisted member shown", async () => {
    const { container } = render(<CircleWaitlistTab />);

    await screen.findByText("Anxiety Circle");
    fireEvent.click(screen.getByText("Anxiety Circle"));
    await waitFor(() => expect(screen.getByText("Waiting User")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
