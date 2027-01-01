import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }) }) },
}));
vi.mock("../TherapistInviteLinkCard", () => ({
  TherapistInviteLinkCard: () => <div data-testid="invite-link-card" />,
}));

import { FirstClientGuide } from "../FirstClientGuide";

describe("FirstClientGuide accessibility", () => {
  it("has no axe violations with the form filled in", async () => {
    const { container } = render(
      <FirstClientGuide open onOpenChange={vi.fn()} onAdd={vi.fn()} isInviting={false} />,
    );
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jordan" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "jordan@example.com" } });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("asks for a name and an email only, and makes a link when asked", () => {
    const onAdd = vi.fn();
    render(<FirstClientGuide open onOpenChange={vi.fn()} onAdd={onAdd} isInviting={false} />);
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(screen.queryByTestId("invite-link-card")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Or share a link" }));
    expect(screen.getByTestId("invite-link-card")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jordan" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "jordan@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(onAdd).toHaveBeenCalledWith({ name: "Jordan", email: "jordan@example.com" });
  });
});
