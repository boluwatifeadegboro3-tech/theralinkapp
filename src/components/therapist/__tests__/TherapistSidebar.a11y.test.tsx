import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/hooks/useTherapistRequestCount", () => ({ useTherapistRequestCount: () => 3 }));
vi.mock("@/hooks/useTherapistUnreadMessageCount", () => ({ useTherapistUnreadMessageCount: () => 2 }));
vi.mock("@/hooks/useNotifications", () => ({ useNotifications: () => ({ unreadCount: 1, notifications: [], markAllAsRead: vi.fn() }) }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));

import { TherapistSidebar } from "../TherapistSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

describe("TherapistSidebar accessibility", () => {
  it("has no axe violations with request/message/notification badges showing", async () => {
    const { container } = render(
      <SidebarProvider defaultOpen>
        <TherapistSidebar activeView="dashboard" onViewChange={vi.fn()} />
      </SidebarProvider>,
    );
    expect(screen.getByText("3")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("renders the tablet rail, with a client page lighting Clients, without axe violations", async () => {
    const { container } = render(
      <SidebarProvider defaultOpen={false}>
        <TherapistSidebar activeView="workspace" onViewChange={vi.fn()} variant="rail" />
      </SidebarProvider>,
    );
    expect(screen.getByRole("button", { name: /clients/i })).toHaveAttribute("aria-current", "page");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
