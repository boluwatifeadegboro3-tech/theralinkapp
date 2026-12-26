import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen, waitFor } from "@/test/test-utils";

const db = vi.hoisted(() => ({ prefs: {} as Record<string, unknown>, loadError: null as unknown, saveError: null as unknown, saves: [] as unknown[] }));
const failed = vi.hoisted(() => vi.fn());
const user = vi.hoisted(() => ({ id: "user-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user }) }));
vi.mock("@/lib/notifyChangeFailed", () => ({ notifyChangeFailed: failed }));
vi.mock("@/hooks/usePushNotifications", () => ({
  usePushNotifications: () => ({ isSupported: true, isSubscribed: false, permission: "default", subscribe: vi.fn(), unsubscribe: vi.fn(), loading: false }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: table === "profiles" ? { reminder_time: "09:30:00" } : table === "user_preferences" ? db.prefs : null, error: db.loadError }) }) }),
      upsert: (row: unknown) => { db.saves.push([table, row]); return Promise.resolve({ error: db.saveError }); },
      update: (row: unknown) => ({ eq: () => { db.saves.push([table, row]); return Promise.resolve({ error: db.saveError }); } }),
    }),
  },
}));

import { NotificationChoices } from "@/components/settings/NotificationChoices";
import NotificationSettingsPage from "../NotificationSettingsPage";

beforeEach(() => {
  failed.mockClear();
  Object.assign(db, { prefs: { daily_quote_enabled: false, checkin_reminder_enabled: true, email_weekly_summary: true }, loadError: null, saveError: null, saves: [] });
});

describe("notification choices", () => {
  it("has no axe violations with every choice and the quiet hours form open", async () => {
    const { container } = render(<NotificationSettingsPage />);
    fireEvent.click(await screen.findByText("More choices"));
    fireEvent.click(screen.getByRole("button", { name: "Set" }));
    expect(screen.getByLabelText("From")).toHaveValue("22:00");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("saves only the switch that changed", async () => {
    render(<NotificationChoices />);
    fireEvent.click(await screen.findByRole("switch", { name: /moment for today/i }));
    await waitFor(() => expect(db.saves).toEqual([["user_preferences", { user_id: "user-1", daily_quote_enabled: true }]]));
  });

  it("puts a switch back and says so when it did not save", async () => {
    db.saveError = { message: "offline" };
    render(<NotificationChoices />);
    const week = await screen.findByRole("switch", { name: "Your week" });
    fireEvent.click(week);
    await waitFor(() => expect(failed).toHaveBeenCalled());
    expect(week).toBeChecked();
  });

  it("sets quiet hours, and turns them off again", async () => {
    render(<NotificationChoices />);
    fireEvent.click(await screen.findByRole("button", { name: "Set" }));
    fireEvent.change(screen.getByLabelText("Until"), { target: { value: "07:30" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("22:00 – 07:30")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    fireEvent.click(screen.getByRole("button", { name: "Turn off quiet hours" }));
    expect(await screen.findByText("Not set")).toBeInTheDocument();
    expect(db.saves).toEqual([
      ["user_preferences", { user_id: "user-1", quiet_from: "22:00", quiet_until: "07:30" }],
      ["user_preferences", { user_id: "user-1", quiet_from: null, quiet_until: null }],
    ]);
  });

  it("leaves out the check-in reminder for therapists", async () => {
    render(<NotificationChoices showCheckIn={false} />);
    await screen.findByRole("switch", { name: "Your week" });
    expect(screen.queryByRole("switch", { name: /check-in reminder/i })).toBeNull();
  });

  it("shows no switches when the choices did not load", async () => {
    db.loadError = { message: "down" };
    render(<NotificationChoices />);
    expect(await screen.findByRole("button", { name: /try again/i })).toBeInTheDocument();
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
  });
});
