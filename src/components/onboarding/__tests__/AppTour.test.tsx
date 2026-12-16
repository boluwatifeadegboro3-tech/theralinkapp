import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import { useSearchParams, useNavigate } from "react-router-dom";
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
import { announceTherapistSetupSaved, markDashboardPainted, __resetDashboardPaintedForTests } from "@/lib/tourEvents";

function authAs(role: "client" | "therapist", id = "user-1") {
  mockUseAuth.mockReturnValue({
    profile: { id, onboarding_completed: true, created_at: new Date().toISOString() },
    userRole: role === "therapist" ? "therapist" : "client",
  });
}

describe("AppTour", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    __resetDashboardPaintedForTests();
  });

  it("shows the client walkthrough for a client, not the therapist one", async () => {
    authAs("client");
    render(<AppTour />, { initialEntries: ["/dashboard"] });
    // Stands in for Dashboard.tsx reporting its own splash-to-content load
    // finished — nothing else here renders that page.
    markDashboardPainted("/dashboard");

    // The 900ms reveal delay (see AppTour's useEffect) runs on real timers.
    await waitFor(() => expect(screen.getByText("Your plan for today")).toBeInTheDocument(), { timeout: 2000 });
    expect(screen.queryByText(/quick tour around your console/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("When something is hard")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("Thera and Calm now are always here")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it('does not offer an updated tour to an existing account with unset flags', async () => {
    mockUseAuth.mockReturnValue({ profile: { id: 'existing-user', onboarding_completed: true, created_at: '2026-11-27T12:00:00Z' }, userRole: 'user' });
    render(<AppTour />, { initialEntries: ['/dashboard'] });
    markDashboardPainted('/dashboard');
    await new Promise(resolve => setTimeout(resolve, 1100));
    expect(screen.queryByText('Your plan for today')).not.toBeInTheDocument();
    expect(mockSupabase.from).not.toHaveBeenCalled();
  });

  it('does not show a second welcome when a new account changes role or device', async () => {
    authAs('therapist');
    mockSupabase.from.mockImplementationOnce(() => {
      const builder = { select: () => builder, eq: () => builder, maybeSingle: async () => ({ data: { client_tour_completed: true, therapist_tour_completed: false }, error: null }) };
      return builder;
    });
    render(<AppTour />, { initialEntries: ['/therapist'] });
    markDashboardPainted('/therapist');
    await new Promise(resolve => setTimeout(resolve, 1100));
    expect(screen.queryByText('Welcome to Theralink')).not.toBeInTheDocument();
  });

  it('never opens the tour when the persistent flag read fails', async () => {
    authAs('client');
    mockSupabase.from.mockImplementationOnce(() => {
      const builder = { select: () => builder, eq: () => builder, maybeSingle: async () => ({ data: null, error: { message: 'Offline' } }) };
      return builder;
    });
    render(<AppTour />, { initialEntries: ['/dashboard'] });
    markDashboardPainted('/dashboard');
    await new Promise(resolve => setTimeout(resolve, 1100));
    expect(screen.queryByText('Your plan for today')).not.toBeInTheDocument();
  });

  it("waits for Dashboard's real paint signal before showing, even once the settle delay has passed", async () => {
    authAs("client");
    render(<AppTour />, { initialEntries: ["/dashboard"] });
    // Deliberately not calling markDashboardPainted yet — the dashboard is
    // still on its own splash, same as a slow chunk load in production.

    // Give the 900ms settle delay plenty of time to pass; without a paint
    // signal the tour must still not have shown itself over the blank page.
    await new Promise((resolve) => setTimeout(resolve, 1300));
    expect(screen.queryByText("Your plan for today")).not.toBeInTheDocument();

    // Only once the dashboard reports its own content has actually painted
    // does the tour reveal itself.
    markDashboardPainted("/dashboard");
    await waitFor(() => expect(screen.getByText("Your plan for today")).toBeInTheDocument());
  });

  it("shows the therapist walkthrough for a therapist, not the client one", async () => {
    authAs("therapist");
    render(<AppTour />, { initialEntries: ["/therapist"] });
    markDashboardPainted("/therapist");

    await waitFor(() => expect(screen.getByText("Welcome to Theralink")).toBeInTheDocument(), { timeout: 2000 });
    expect(screen.getByText(/quick tour around your console/i)).toBeInTheDocument();
    expect(screen.queryByText(/so you know where everything lives/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show me" }));
    await waitFor(() => expect(screen.getByText("Your dashboard")).toBeInTheDocument());
  });

  it("does not replay an existing user tour through an old retake link", async () => {
    authAs("client");
    // Already seen — the only way `visible` can become true in this test is
    // the ?tour=1 URL-flag effect, not the auto-show-on-first-login path.
    // `*Once` so this doesn't leak into later tests in this file (the
    // shared mock from `vi.hoisted` is only reset via `clearAllMocks` in
    // `beforeEach`, which clears calls/results but not a custom
    // `mockImplementation` set with the non-`Once` form).
    mockSupabase.from.mockImplementationOnce(() => {
      const builder: Record<string, (...args: unknown[]) => unknown> = {};
      builder.select = () => builder;
      builder.update = () => builder;
      builder.eq = () => builder;
      builder.maybeSingle = vi.fn(() =>
        Promise.resolve({ data: { therapist_tour_completed: true, client_tour_completed: true }, error: null }),
      );
      return builder;
    });

    // Stands in for the real "Retake tour" triggers (TourReplayCard,
    // TherapistSettingsView), which navigate to `?tour=1` on a page AppTour
    // is already mounted on — in the real app AppTour is mounted once at
    // the app root and never remounts, so this only passes if the ?tour=1
    // effect reacts to the URL changing, not just to the initial mount.
    function RetakeTourLink() {
      const navigate = useNavigate();
      return <button type="button" onClick={() => navigate('/dashboard?tour=1')}>Retake tour</button>;
    }

    render(
      <>
        <RetakeTourLink />
        <AppTour />
      </>,
      { initialEntries: ["/settings"] },
    );

    fireEvent.click(screen.getByRole("button", { name: "Retake tour" }));
    await new Promise(resolve => setTimeout(resolve, 1100));
    expect(screen.queryByText("Welcome to Theralink")).not.toBeInTheDocument();
  });

  it("highlights the real element when one exists, and falls back to a centered card when it doesn't", async () => {
    authAs("client");
    render(
      <>
        {/* Matches the client tour's second step (spotlight: 'right-now'). */}
        <div data-tour="right-now">Moments</div>
        <AppTour />
      </>,
      { initialEntries: ["/dashboard"] },
    );
    markDashboardPainted("/dashboard");

    // Step 0 points at today's focus, which isn't on screen here — so it
    // falls back to the plain centered card.
    await waitFor(() => expect(screen.getByText("Your plan for today")).toBeInTheDocument(), { timeout: 2000 });
    expect(screen.queryByTestId("tour-spotlight-highlight")).not.toBeInTheDocument();

    // Step 1 points at the real `right-now` element rendered above, which the
    // jsdom geometry stub reports as on-screen — the spotlight renders.
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("When something is hard")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId("tour-spotlight-highlight")).toBeInTheDocument());
  });

  it("navigates itself to a step's route before trying to highlight it, instead of requiring the person to click there first", async () => {
    authAs("therapist");
    // Stands in for the real therapist console's tab panels: each one's
    // `data-tour` anchor only exists in the DOM while its own tab is
    // active, same as the real tabbed view — so this only passes if the
    // tour changed the URL itself rather than just advancing `step`.
    function TabPanels() {
      const [params] = useSearchParams();
      const tab = params.get("view");
      return (
        <>
          {tab === "dashboard" && <div data-tour="therapist-dashboard">Dashboard panel</div>}
          {tab === "clients" && <div data-tour="therapist-clients">Clients panel</div>}
        </>
      );
    }
    render(
      <>
        <TabPanels />
        <AppTour />
      </>,
      { initialEntries: ["/therapist"] },
    );
    markDashboardPainted("/therapist");

    await waitFor(() => expect(screen.getByText("Welcome to Theralink")).toBeInTheDocument(), { timeout: 2000 });
    fireEvent.click(screen.getByRole("button", { name: "Show me" }));

    // "Your dashboard" step: not on a tab=dashboard URL yet, so the panel
    // isn't rendered until the tour navigates there itself.
    await waitFor(() => expect(screen.getByText("Your dashboard")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Dashboard panel")).toBeInTheDocument());

    // Advancing via the plain "Next" button (not a step-specific action
    // click) must itself carry the URL from tab=dashboard to tab=clients
    // for the next step's panel — and therefore its highlight — to exist.
    // (The step transition briefly renders both the exiting and entering
    // card, so there can be two "Next" buttons for an instant — wait for
    // that crossfade to settle to a single one before clicking.)
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Next" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("Clients")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Clients panel")).toBeInTheDocument());
    expect(screen.queryByText("Dashboard panel")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("tour-spotlight-highlight")).toBeInTheDocument());
  });

  it("hides (not ends) the tour on the profile/availability setup step, then resumes at the next step once saved", async () => {
    authAs("therapist");
    render(<AppTour />, { initialEntries: ["/therapist"] });
    markDashboardPainted("/therapist");

    await waitFor(() => expect(screen.getByText("Welcome to Theralink")).toBeInTheDocument(), { timeout: 2000 });
    fireEvent.click(screen.getByRole("button", { name: "Show me" }));

    // Step through every stop via "Continue the tour" (the secondary button
    // next to each step's own action) to reach the profile/availability
    // setup step without navigating anywhere.
    const stepsBeforeProfile = [
      "Your dashboard", "Clients", "Requests", "Sessions", "Workspace",
    ];
    for (const title of stepsBeforeProfile) {
      await waitFor(() => expect(screen.getByText(title)).toBeInTheDocument());
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
    }
    await waitFor(() => expect(screen.getByText("Your public profile")).toBeInTheDocument());

    // Clicking the step's real action ("Edit my profile") sends the person
    // to the profile tab and hides the tour — it must not vanish for good.
    fireEvent.click(screen.getByRole("button", { name: /edit my profile/i }));
    await waitFor(() => expect(screen.queryByText("Your public profile")).not.toBeInTheDocument());
    expect(screen.queryByText("You're set up")).not.toBeInTheDocument();

    // Only once the profile/availability screen reports an actual save does
    // the tour resume, landing on the next step.
    announceTherapistSetupSaved();
    await waitFor(() => expect(screen.getByText("Billing & superbills")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("Settings")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByText("You're set up")).toBeInTheDocument());
  });
});
