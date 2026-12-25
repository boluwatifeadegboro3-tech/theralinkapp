import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/usePushNotifications", () => ({
  usePushNotifications: () => ({ isSupported: true, isSubscribed: true, loading: false, permission: "granted", subscribe: vi.fn(), unsubscribe: vi.fn() }),
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () =>
            Promise.resolve({
              data: {
                push_session_request: true,
                push_new_connection: false,
                push_messages: true,
                push_system_updates: false,
                email_client_requests: true,
                email_client_messages: true,
                email_all_notifications: true,
              },
              error: null,
            }),
        }),
      }),
      upsert: () => Promise.resolve({ error: null }),
    }),
  },
}));

import { TherapistNotificationPreferencesCard } from "../TherapistNotificationPreferencesCard";

describe("TherapistNotificationPreferencesCard accessibility", () => {
  it("has no axe violations once real preferences have loaded (mix of on/off switches)", async () => {
    const { container, getAllByRole } = render(<TherapistNotificationPreferencesCard />);

    await waitFor(() => expect(getAllByRole("switch").every((s) => !s.hasAttribute("disabled"))).toBe(true));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
