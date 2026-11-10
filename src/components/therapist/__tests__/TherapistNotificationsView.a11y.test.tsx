import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/hooks/useNotifications", () => ({
  useNotifications: () => ({
    notifications: [
      {
        id: "n1",
        title: "New client connected",
        body: "Jordan accepted your invitation.",
        kind: "client_connected",
        route: null,
        read_at: null,
        created_at: new Date().toISOString(),
      },
    ],
    isLoading: false,
    unreadCount: 1,
    markRead: vi.fn(),
    markAllRead: vi.fn(),
    dismiss: vi.fn(),
  }),
}));

import { TherapistNotificationsView } from "../TherapistNotificationsView";

describe("TherapistNotificationsView accessibility", () => {
  it("has no axe violations with an unread notification listed", async () => {
    const { container } = render(<TherapistNotificationsView />);
    expect(screen.getByText("New client connected")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
