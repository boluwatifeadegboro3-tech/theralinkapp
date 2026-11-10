import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn().mockResolvedValue({ data: null, error: null }) },
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { UsersTab } from "../UsersTab";

const profiles = [
  { id: "u1", email: "u1@example.com", nickname: "User One", strikes_count: 0, created_at: new Date().toISOString() },
  { id: "u2", email: "u2@example.com", nickname: "User Two", strikes_count: 1, created_at: new Date().toISOString() },
];

describe("UsersTab accessibility", () => {
  it("has no axe violations with real user rows rendered (not the empty/loading state)", async () => {
    const { container } = render(
      <UsersTab
        profiles={profiles}
        filteredProfiles={profiles}
        searchTerm=""
        roleFilter="all"
        roleCounts={{ all: 2, user: 2, moderator: 0, therapist: 0, enterprise_admin: 0, partner: 0, admin: 0 }}
        getUserRole={() => "user"}
        getUserHasGrant={() => false}
        onSearchChange={vi.fn()}
        onFilterChange={vi.fn()}
        onRoleChange={vi.fn()}
        onAddStrike={vi.fn()}
        onDeleteAccount={vi.fn()}
        onGrantPremium={vi.fn()}
        onRevokePremium={vi.fn()}
        loading={false}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
