import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }) }),
    }),
  },
}));

import { CommunicationTemplates } from "../CommunicationTemplates";

describe("CommunicationTemplates accessibility", () => {
  it("has no axe violations with a template open for editing", async () => {
    const { container } = render(<CommunicationTemplates />);
    fireEvent.click(await screen.findByText("Setting a Boundary"));
    await screen.findByPlaceholderText("Customize your script...");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
