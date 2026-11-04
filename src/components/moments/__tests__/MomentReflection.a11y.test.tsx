import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";
import { vi } from "vitest";

// Phase 8 (THERALINK_MASTER_ROADMAP.md priority 16): first automated a11y
// regression coverage in this codebase. Targets the reflection step every
// one of the 13 Moment flows renders, including this session's additions
// (the trigger-text input from Phase 2, the better/same/worse prompt).
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));

import { MomentReflection } from "../MomentReflection";

describe("MomentReflection accessibility", () => {
  it("has no axe violations in its initial reflection prompt", async () => {
    const { container } = render(<MomentReflection momentId="anxious" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
