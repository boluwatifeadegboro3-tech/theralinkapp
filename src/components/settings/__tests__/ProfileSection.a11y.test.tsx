import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => {
  const builder: any = {};
  builder.select = () => builder;
  builder.eq = () => {
    const chained: any = Promise.resolve({ count: 3, data: null, error: null });
    chained.eq = () => Promise.resolve({ count: 3, data: null, error: null });
    return chained;
  };
  return { supabase: { from: () => builder } };
});

import { ProfileSection } from "../ProfileSection";

describe("ProfileSection accessibility", () => {
  it("has no axe violations once account stats have loaded", async () => {
    const { container } = render(
      <ProfileSection
        profile={{ email: "user1@example.com", nickname: "User One", created_at: new Date().toISOString() }}
        nickname="User One"
        onNicknameChange={vi.fn()}
        userId="user-1"
      />
    );

    await waitFor(() => expect(screen.getAllByText("3").length).toBeGreaterThan(0));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
