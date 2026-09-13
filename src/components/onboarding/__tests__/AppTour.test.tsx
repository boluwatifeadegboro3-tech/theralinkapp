import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys

// jsdom has no layout engine: every element's getBoundingClientRect() and
// offsetParent are zero/null by default, which would make the spotlight
// engine treat every element as "not on screen" regardless of what's
// actually in the test DOM. Stub geometry only for elements carrying a
// data-tour attribute, so the fallback-vs-spotlight branch is genuinely
// exercised by whether such an element exists, not by a jsdom quirk.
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
      // Neither tour flag is set — the tour is due, same as a real
      // profile that has never seen it.
      Promise.resolve({ data: { therapist_tour_completed: false, client_tour_completed: false }, error: null }),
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

function authAs(role: "client" | "therapist", id = "user-1") {
  mockUseAuth.mockReturnValue({
    profile: { id },
    userRole: role === "therapist" ? "therapist" : "client",
  });
}

describe("AppTour", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it("shows the client walkthrough for a client, not the therapist one", async () => {
    authAs("client");
    render(<AppTour />, { initialEntries: ["/dashboard"] });

    // The 900ms reveal delay (see AppTour's useEffect) runs on real timers.
    await waitFor(() => expect(screen.getByText("Welcome to TheraLink")).toBeInTheDocument(), { timeout: 2000 });

    // Body copy is role-specific even though the title is shared wording.
    expect(screen.getByText(/track how you.re doing, get support in hard moments/i)).toBeInTheDocument();
    expect(screen.queryByText(/full walkthrough of your console/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Start the tour" }));
    await waitFor(() => expect(screen.getByText("1. Home")).toBeInTheDocument());
  });

  it("shows the therapist walkthrough for a therapist, not the client one", async () => {
    authAs("therapist");
    render(<AppTour />, { initialEntries: ["/therapist"] });

    await waitFor(() => expect(screen.getByText("Welcome to TheraLink")).toBeInTheDocument(), { timeout: 2000 });
    expect(screen.getByText(/full walkthrough of your console/i)).toBeInTheDocument();
    expect(screen.queryByText(/track how you.re doing, get support in hard moments/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Start the tour" }));
    await waitFor(() => expect(screen.getByText("1. Your workspace")).toBeInTheDocument());
  });

  it("highlights the real element when one exists, and falls back to a centered card when it doesn't", async () => {
    authAs("client");
    render(
      <>
        {/* Matches the client tour's second step (spotlight: 'nav-home'). */}
        <div data-tour="nav-home">Home</div>
        <AppTour />
      </>,
      { initialEntries: ["/dashboard"] },
    );

    // Step 0 ("welcome") has no spotlight target at all — always the
    // plain centered card, regardless of what's on screen.
    await waitFor(() => expect(screen.getByText("Welcome to TheraLink")).toBeInTheDocument(), { timeout: 2000 });
    expect(screen.queryByTestId("tour-spotlight-highlight")).not.toBeInTheDocument();

    // Step 1 ("home") points at the real `nav-home` element rendered above,
    // which the jsdom geometry stub reports as on-screen — the spotlight
    // should now render instead of the centered card.
    fireEvent.click(screen.getByRole("button", { name: "Start the tour" }));
    await waitFor(() => expect(screen.getByText("1. Home")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId("tour-spotlight-highlight")).toBeInTheDocument());
  });
});
