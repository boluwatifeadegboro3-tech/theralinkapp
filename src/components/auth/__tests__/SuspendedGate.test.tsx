import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { SuspendedGate } from "../SuspendedGate";

describe("SuspendedGate", () => {
  it("shows a ban message with no lift time for a ban", () => {
    render(<SuspendedGate isBanned reason="repeated harassment" suspendedUntil={null} onSignOut={vi.fn()} />);
    expect(screen.getByText(/account has been banned/i)).toBeInTheDocument();
    expect(screen.getByText(/repeated harassment/i)).toBeInTheDocument();
    expect(screen.queryByText(/you'll be able to sign back in/i)).not.toBeInTheDocument();
  });

  it("shows when access resumes for a time-boxed suspension", () => {
    const until = new Date(Date.now() + 3_600_000).toISOString();
    render(<SuspendedGate isBanned={false} reason={null} suspendedUntil={until} onSignOut={vi.fn()} />);
    expect(screen.getByText(/temporarily suspended/i)).toBeInTheDocument();
    expect(screen.getByText(/you'll be able to sign back in/i)).toBeInTheDocument();
  });

  it("calls onSignOut when the sign-out button is clicked", () => {
    const onSignOut = vi.fn();
    render(<SuspendedGate isBanned reason={null} suspendedUntil={null} onSignOut={onSignOut} />);
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations", async () => {
    const { container } = render(<SuspendedGate isBanned reason={null} suspendedUntil={null} onSignOut={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
