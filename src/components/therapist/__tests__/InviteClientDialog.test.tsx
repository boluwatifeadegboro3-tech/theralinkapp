import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { InviteClientDialog } from "../InviteClientDialog";

describe("InviteClientDialog", () => {
  const mockOnOpenChange = vi.fn();
  const mockOnInvite = vi.fn();

  it("renders trigger button", () => {
    render(
      <InviteClientDialog
        open={false}
        onOpenChange={mockOnOpenChange}
        onInvite={mockOnInvite}
        isInviting={false}
      />
    );
    expect(screen.getByRole("button", { name: /Invite Client/i })).toBeInTheDocument();
  });

  it("shows dialog content when open", () => {
    render(
      <InviteClientDialog
        open={true}
        onOpenChange={mockOnOpenChange}
        onInvite={mockOnInvite}
        isInviting={false}
      />
    );
    expect(screen.getByText(/Invite a Client/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/client@example\.com/i)).toBeInTheDocument();
  });

  it("has disabled send button when inviting", () => {
    render(
      <InviteClientDialog
        open={true}
        onOpenChange={mockOnOpenChange}
        onInvite={mockOnInvite}
        isInviting={true}
      />
    );
    const sendButton = screen.getByRole("button", { name: /Sending|Send Invitation/i });
    expect(sendButton).toBeDisabled();
  });

  it("shows validation hint about email format", () => {
    render(
      <InviteClientDialog
        open={true}
        onOpenChange={mockOnOpenChange}
        onInvite={mockOnInvite}
        isInviting={false}
      />
    );
    expect(screen.getByText(/must have a TheraLink account/i)).toBeInTheDocument();
  });
});
