import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/hooks/useTherapistRequestCount", () => ({ useTherapistRequestCount: () => 3 }));
vi.mock("@/hooks/useTherapistUnreadMessageCount", () => ({ useTherapistUnreadMessageCount: () => 2 }));
vi.mock("@/hooks/useNotifications", () => ({ useNotifications: () => ({ unreadCount: 1, notifications: [], markAllAsRead: vi.fn() }) }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));

import { TherapistBottomNav } from "../TherapistBottomNav";

describe("TherapistBottomNav accessibility", () => {
  it("has no axe violations once the 'More' sheet is open", async () => {
    // Only renders (via a portal to document.body) below the lg breakpoint.
    window.innerWidth = 500;

    render(<TherapistBottomNav activeView="dashboard" onViewChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("menuitem", { name: /more/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    // Rendered through a portal straight to document.body, outside the
    // render container, so axe must scan the body itself.
    const results = await axe(document.body);
    expect(results).toHaveNoViolations();
  });
});
