import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys

// Same jsdom geometry stub as AppTour.test.tsx: only elements carrying a
// data-tour attribute are reported as on-screen, so the spotlight-vs-
// centered branch is driven by the test DOM, not a jsdom quirk.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "offsetParent", {
    configurable: true,
    get() {
      return this.hasAttribute("data-tour") ? document.body : null;
    },
  });
  Element.prototype.getBoundingClientRect = vi.fn(function (this: Element) {
    const onScreen = this.hasAttribute("data-tour");
    const size = onScreen ? { top: 200, left: 40, width: 120, height: 40 } : { top: 0, left: 0, width: 0, height: 0 };
    return {
      ...size,
      right: size.left + size.width,
      bottom: size.top + size.height,
      x: size.left,
      y: size.top,
      toJSON() { return this; },
    } as DOMRect;
  });
  Element.prototype.scrollIntoView = vi.fn();
});

const { mockSupabase, mockUseAuth } = vi.hoisted(() => {
  function makeProfilesBuilder() {
    const builder: Record<string, (...args: unknown[]) => unknown> = {};
    builder.select = () => builder;
    builder.update = () => builder;
    builder.eq = () => builder;
    builder.maybeSingle = vi.fn(() =>
      Promise.resolve({ data: { id: "user-1", therapist_tour_completed: false, client_tour_completed: false }, error: null }),
    );
    return builder;
  }
  const mockSupabase = { from: vi.fn(() => makeProfilesBuilder()) };
  const mockUseAuth = vi.fn();
  return { mockSupabase, mockUseAuth };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: mockSupabase }));
vi.mock("@/lib/auth", () => ({ useAuth: () => mockUseAuth() }));

import { AppTour } from "@/components/onboarding/AppTour";
import { markDashboardPainted, __resetDashboardPaintedForTests } from "@/lib/tourEvents";

function authAs(role: "client" | "therapist", id = "user-1") {
  mockUseAuth.mockReturnValue({
    profile: { id, onboarding_completed: true, created_at: new Date().toISOString() },
    userRole: role === "therapist" ? "therapist" : "client",
  });
}

describe("AppTour accessibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    __resetDashboardPaintedForTests();
  });

  it("has no axe violations on the centered welcome step (no spotlight target, Back hidden)", async () => {
    authAs("client");
    const { container } = render(<AppTour />, { initialEntries: ["/dashboard"] });
    markDashboardPainted("/dashboard");

    await waitFor(() => expect(screen.getByText("Welcome to Theralink")).toBeInTheDocument(), { timeout: 2000 });
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations on a spotlighted step with a real on-screen target, the Back button, and a step action shown", async () => {
    authAs("client");
    const { container } = render(
      <>
        {/* Matches the client tour's second step (spotlight: 'let-it-out'),
            which also carries a real `action` button. */}
        <div data-tour="let-it-out">Home</div>
        <AppTour />
      </>,
      { initialEntries: ["/dashboard"] },
    );
    markDashboardPainted("/dashboard");

    await waitFor(() => expect(screen.getByText("Welcome to Theralink")).toBeInTheDocument(), { timeout: 2000 });
    fireEvent.click(screen.getByRole("button", { name: "Show me" }));
    await waitFor(() => expect(screen.getByText("When something's heavy")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId("tour-spotlight-highlight")).toBeInTheDocument());

    // Advance once more so the Back button (icon-only) is also showing.
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Next" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Moments" })).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Previous step" })).toBeInTheDocument();

    expect(await axe(container)).toHaveNoViolations();
  });
});
