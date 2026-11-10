import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));

import { SuggestResourceDialog } from "../SuggestResourceDialog";

// jsdom doesn't implement scrollIntoView; Radix's Select calls it on its
// items when a listbox opens.
Element.prototype.scrollIntoView = vi.fn();

describe("SuggestResourceDialog accessibility", () => {
  it("has no axe violations on the journal-prompt branch (custom prompt + note filled)", async () => {
    const { container } = render(
      <SuggestResourceDialog open onOpenChange={vi.fn()} clientId="client-1" clientName="Jordan" />,
    );
    fireEvent.click(screen.getAllByRole("combobox")[0]);
    fireEvent.click(await screen.findByText(/journal prompt/i));
    expect(await screen.findByPlaceholderText(/write your own/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
