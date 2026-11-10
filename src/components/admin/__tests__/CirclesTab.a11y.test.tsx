import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "admin-1" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

// Chainable query builder: every call returns `this` except a terminal
// `.then` so `await` resolves to the row set configured for that table.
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
      if (table === "circle_members") return makeBuilder([{ id: "m1", circle_id: "c1", user_id: "u1", status: "active" }]);
      if (table === "profiles") return makeBuilder([{ id: "u1", nickname: "User One", email: "u1@example.com" }]);
      return makeBuilder([]);
    },
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  },
}));

import { CirclesTab } from "../CirclesTab";

describe("CirclesTab accessibility", () => {
  it("has no axe violations with a circle's members and selectors rendered", async () => {
    const circles = [{ id: "c1", title: "Anxiety Circle", topic: "Anxiety", agenda_template_id: null, moderator_user_id: null }];
    const agendaTemplates = [{ id: "a1", agenda_title: "Intro", objective: "Welcome", phase: "phase_1", topic_category: "Rapport" }];
    const moderators = [{ id: "mod1", email: "mod1@example.com", nickname: "Mod One", strikes_count: 0, created_at: new Date().toISOString() }];

    const { container } = render(
      <CirclesTab
        circles={circles}
        agendaTemplates={agendaTemplates}
        moderators={moderators}
        getModeratorName={() => "Unassigned"}
        onAssignAgenda={vi.fn()}
        onAssignModerator={vi.fn()}
      />
    );

    await waitFor(() => expect(screen.getByText("User One")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
