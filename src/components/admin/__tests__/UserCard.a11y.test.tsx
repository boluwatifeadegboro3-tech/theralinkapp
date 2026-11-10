import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn().mockResolvedValue({ data: null, error: null }) },
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { UserCard } from "../UserCard";

const baseProfile = {
  id: "user-1",
  email: "user1@example.com",
  nickname: "User One",
  strikes_count: 2,
  created_at: new Date().toISOString(),
  is_banned: false,
  suspended_until: null,
};

describe("UserCard accessibility", () => {
  it("has no axe violations with the Grant Premium popover open (non-default branch)", async () => {
    const { container } = render(
      <UserCard
        profile={baseProfile}
        role="user"
        hasGrant={false}
        onRoleChange={vi.fn()}
        onAddStrike={vi.fn()}
        onDeleteAccount={vi.fn()}
        onGrantPremium={vi.fn()}
        onRevokePremium={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /grant premium/i }));
    await screen.findByText(/grant free premium/i);

    // The card itself, scoped like every other component test here.
    expect(await axe(container)).toHaveNoViolations();
    // Radix portals the popover content to document.body; check that
    // subtree directly rather than the whole body (which would also fail
    // axe's document-level "region"/landmarks rule — not a real markup bug
    // in this isolated component render).
    const popover = screen.getByRole("dialog");
    expect(await axe(popover)).toHaveNoViolations();
  });

  it("has no axe violations with the delete-account confirmation dialog open", async () => {
    const { container } = render(
      <UserCard
        profile={{ ...baseProfile, is_banned: true, strikes_count: 5 }}
        role="admin"
        hasGrant={true}
        onRoleChange={vi.fn()}
        onAddStrike={vi.fn()}
        onDeleteAccount={vi.fn()}
        onGrantPremium={vi.fn()}
        onRevokePremium={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    const dialog = await screen.findByRole("alertdialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
