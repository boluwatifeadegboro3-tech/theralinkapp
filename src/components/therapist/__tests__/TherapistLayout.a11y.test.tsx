import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/hooks/useTherapistRequestCount", () => ({ useTherapistRequestCount: () => 3 }));
vi.mock("@/hooks/useTherapistUnreadMessageCount", () => ({ useTherapistUnreadMessageCount: () => 2 }));
vi.mock("@/hooks/useNotifications", () => ({ useNotifications: () => ({ unreadCount: 1, notifications: [], markAllAsRead: vi.fn() }) }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));
vi.mock("@/components/pwa/AddToHomeBanner", () => ({ AddToHomeBanner: () => null }));

import { TherapistLayout } from "../TherapistLayout";

// jsdom doesn't implement Element.scrollTo; TherapistLayout calls it on the
// main scroll container whenever activeView changes (including on mount).
Element.prototype.scrollTo = vi.fn();

describe("TherapistLayout accessibility", () => {
  it("has no axe violations with the sidebar, bottom nav and badge counts showing", async () => {
    const { container } = render(
      <TherapistLayout activeView="clients" onViewChange={vi.fn()}>
        <div>Clients content</div>
      </TherapistLayout>,
    );
    expect(screen.getByText("Clients content")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
