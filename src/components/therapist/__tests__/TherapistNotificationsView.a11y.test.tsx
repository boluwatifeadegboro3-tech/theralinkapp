import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen } from "@/test/test-utils";

const state = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock("@/hooks/useNotifications", () => ({ useNotifications: () => state.value }));

import { TherapistNotificationsView } from "../TherapistNotificationsView";

const dismissRead = vi.fn();
const retry = vi.fn();
const row = (id: string, title: string, over: Record<string, unknown> = {}) => ({
  id, title, body: null, kind: "client_connected", route: null, read_at: null, created_at: new Date().toISOString(), ...over,
});

beforeEach(() => {
  dismissRead.mockClear();
  state.value = {
    notifications: [
      row("n1", "New client connected", { body: "Jordan accepted your invitation." }),
      row("n2", "A practice was finished", { kind: "assignment_completed", read_at: new Date().toISOString(), created_at: "2025-03-04T12:00:00Z" }),
    ],
    isLoading: false, loadFailed: false, retry, unreadCount: 1,
    markRead: vi.fn(), markAllRead: vi.fn(), dismiss: vi.fn(), dismissRead,
  };
});

describe("TherapistNotificationsView", () => {
  it("has no axe violations with read and unread notifications listed", async () => {
    const { container } = render(<TherapistNotificationsView />);
    expect(screen.getByText("New client connected")).toBeInTheDocument();
    expect(screen.getByText("4 Mar")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("clears the read ones without a swipe", () => {
    render(<TherapistNotificationsView />);
    fireEvent.click(screen.getByRole("button", { name: "Clear the ones you have read" }));
    expect(dismissRead).toHaveBeenCalled();
  });

  it("says so when they could not be loaded, never that all is caught up", () => {
    state.value = { ...state.value, notifications: [], unreadCount: 0, loadFailed: true };
    render(<TherapistNotificationsView />);
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(retry).toHaveBeenCalled();
    expect(screen.queryByText(/caught up/i)).toBeNull();
  });
});
