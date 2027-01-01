import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import { axe } from "jest-axe";
import { mockSupabaseClient } from "@/test/mocks/supabase";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: mockSupabaseClient,
}));

// Mock useAuth
const mockUseAuth = vi.fn();
vi.mock("@/lib/auth", () => ({
  useAuth: () => mockUseAuth(),
}));

// Mock useToast
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

// Mock usePageMeta
vi.mock("@/hooks/usePageMeta", () => ({
  usePageMeta: vi.fn(),
}));

// Mock PAGE_META
vi.mock("@/config/pageMeta", () => ({
  PAGE_META: {
    onboarding: { title: "Onboarding", description: "Complete your setup" },
  },
}));

vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

import Onboarding from "@/pages/Onboarding";
import confetti from "canvas-confetti";
import { GUEST_DRAFT_KEY } from "@/lib/guestOnboarding";

describe("Onboarding Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Onboarding saves a draft so people can resume; start each check fresh.
    localStorage.clear();
    sessionStorage.clear();

    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "test@example.com" },
      profile: { id: "test-user-id", onboarding_completed: false },
      loading: false,
      refreshProfile: vi.fn().mockResolvedValue(undefined),
    });
  });

  const goPastName = async () => {
    fireEvent.change(screen.getByPlaceholderText("e.g. Alex"), { target: { value: "Sam" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    await screen.findByRole("button", { name: "Not yet" });
  };

  it("starts by asking for a first name, with a tappable crisis-help note", () => {
    render(<Onboarding />, { initialEntries: ["/onboarding"] });

    expect(screen.getAllByText("Step 1 of 5").length).toBeGreaterThan(0);
    expect(screen.getByPlaceholderText("e.g. Alex")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get help now" })).toHaveAttribute("href", "/get-help");
  });

  it("gives a visitor one Back, a way to sign in, and moves on with Enter", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, refreshProfile: vi.fn() });
    const { container } = render(<Onboarding />, { initialEntries: ["/onboarding"] });
    expect(screen.getAllByRole("button", { name: "Back" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth");
    expect(await axe(container)).toHaveNoViolations();

    const name = screen.getByLabelText("First name");
    fireEvent.keyDown(name, { key: "Enter" });
    expect(screen.queryByRole("button", { name: "Not yet" })).not.toBeInTheDocument();
    fireEvent.change(name, { target: { value: "Sam" } });
    fireEvent.keyDown(name, { key: "Enter" });
    expect(await screen.findByRole("button", { name: "Not yet" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Back" })).toHaveLength(1);
  });

  it("lets someone with an account sign out, with no Back on their first step", () => {
    render(<Onboarding />, { initialEntries: ["/onboarding"] });
    expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("keeps Continue disabled until a first name is entered", () => {
    render(<Onboarding />, { initialEntries: ["/onboarding"] });

    const continueButton = screen.getByRole("button", { name: /continue/i });
    expect(continueButton).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText("e.g. Alex"), { target: { value: "Sam" } });
    expect(continueButton).not.toBeDisabled();
  });

  it("asks about a therapist next and needs an answer to continue", async () => {
    const { container } = render(<Onboarding />, { initialEntries: ["/onboarding"] });
    await goPastName();

    expect(screen.getAllByText("Step 2 of 5").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /continue/i })).toBeDisabled();
    expect(screen.getByRole("group", { name: "Do you have a therapist?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Not yet" }));
    expect(screen.getByRole("button", { name: "Not yet", pressed: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yes", pressed: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue/i })).not.toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("skips the invite step when the person has no therapist", async () => {
    render(<Onboarding />, { initialEntries: ["/onboarding"] });
    await goPastName();

    fireEvent.click(screen.getByRole("button", { name: "Not yet" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect((await screen.findAllByText("Step 3 of 4")).length).toBeGreaterThan(0);
  });

  it("offers two ways to connect, opens only what the chosen one needs, and never drops a mistyped email", async () => {
    const { container } = render(<Onboarding />, { initialEntries: ["/onboarding"] });
    await goPastName();
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // Nothing is chosen for them.
    await screen.findByRole("group", { name: "How would you like to connect?" });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Skip for now" })).toBeInTheDocument();
    expect(screen.getByText("You can connect later from My therapist.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "I have an invite link" }));
    fireEvent.change(screen.getByLabelText("Invite link or code"), { target: { value: "AB12-CD34" } });
    expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Invite my therapist" }));
    expect(screen.queryByLabelText("Invite link or code")).toBeNull();
    // The code typed before switching no longer counts.
    expect(screen.getByRole("button", { name: "Skip for now" })).toBeInTheDocument();
    expect(screen.getByText(/Nothing is sent until/)).toBeInTheDocument();

    const email = screen.getByLabelText("Therapist's email");
    fireEvent.change(email, { target: { value: "sam@clinic" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("alert")).toHaveTextContent("does not look right");
    expect(email).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.change(email, { target: { value: "sam@clinic.org" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect((await screen.findAllByText("Step 4 of 5")).length).toBeGreaterThan(0);
  });

  it("goes back to the therapist question from step 4 when there is no therapist", async () => {
    render(<Onboarding />, { initialEntries: ["/onboarding"] });
    await goPastName();
    fireEvent.click(screen.getByRole("button", { name: "Not yet" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    await screen.findAllByText("Step 3 of 4");

    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect((await screen.findAllByText("Step 2 of 4")).length).toBeGreaterThan(0);
  });

  it("shows the Theralink loading screen while sign-in is resolving", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      profile: null,
      loading: true,
      refreshProfile: vi.fn(),
    });

    const { container } = render(<Onboarding />, { initialEntries: ["/onboarding"] });
    expect(container.querySelector('[data-tl-splash="true"]')).not.toBeNull();
  });

  it("lets a new visitor answer the questions before having an account, then sends them to sign up", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, refreshProfile: vi.fn() });
    render(<Onboarding />, { initialEntries: ["/onboarding?next=%2Ffind-support"] });

    expect(screen.getAllByText("Step 1 of 5").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth");
    fireEvent.change(screen.getByPlaceholderText("e.g. Alex"), { target: { value: "Ada" } });
    await waitFor(() => expect(localStorage.getItem(GUEST_DRAFT_KEY)).toContain("Ada"));
  });

  it("remembers the topic tapped on the landing page, shown open so it can be changed", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, refreshProfile: vi.fn() });
    render(<Onboarding />, { initialEntries: ["/onboarding?for=sleep"] });
    await goPastName();
    fireEvent.click(screen.getByRole("button", { name: "Not yet" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByRole("button", { name: /sleep has stopped working/i, pressed: true })).toBeInTheDocument();
    expect(localStorage.getItem(GUEST_DRAFT_KEY)).toContain("sleep_stopped_working");
    expect(screen.getByRole("button", { name: /continue/i })).toBeEnabled();
  });

  it("comes back to the first step after trying it, and Back and Continue lead on from there", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, refreshProfile: vi.fn() });
    localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify({
      step: 4, mindScreen: "first", firstName: "Ada", hasTherapist: "no", goals: [], customGoals: [],
      lifeExperiences: [{ group: "daily_life_and_self", items: ["mind_wont_switch_off"] }], focusDetails: {},
      demoAge: "", demoTherapyType: "", demoRegion: "", eligibility: false, savedAt: Date.now(),
    }));
    render(<Onboarding />, { initialEntries: ["/onboarding"] });
    expect(await screen.findByRole("link", { name: "Try it now" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(localStorage.getItem(GUEST_DRAFT_KEY)).toContain('"mindScreen":"more"'));
    // Each thing chosen needs a few words, so there is no Skip and Continue waits for them.
    const notSure = await screen.findByRole("button", { name: "I'm not sure yet" });
    expect(screen.queryByRole("button", { name: /skip/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("A few words are enough.");
    fireEvent.click(notSure);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("link", { name: "Try it now" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("button", { name: "18 or over" })).toBeInTheDocument();
  });

  it("asks for an 18-or-over confirmation on the last screen before the account can be made", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, refreshProfile: vi.fn() });
    localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify({
      step: 5, firstName: "Ada", hasTherapist: "no", goals: [], customGoals: [],
      lifeExperiences: [{ group: "daily_life_and_self", items: ["feel_stuck"] }], focusDetails: {},
      demoAge: "", demoTherapyType: "", demoRegion: "", eligibility: true, savedAt: Date.now(),
    }));
    const { container } = render(<Onboarding />, { initialEntries: ["/onboarding"] });

    const finish = await screen.findByRole("button", { name: /create my account/i });
    expect(finish).toBeDisabled();
    // The restored step animates in after the first screen leaves.
    fireEvent.click(await screen.findByRole("button", { name: "18 or over" }));
    expect(screen.getByRole("button", { name: "18 or over" })).toHaveAttribute("aria-pressed", "true");
    expect(finish).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("finishes setup from answers given before sign-up, holding the confetti until home", async () => {
    const update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    mockSupabaseClient.from.mockImplementation(() => ({
      update,
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    }) as never);
    localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify({
      step: 7, firstName: "Ada", hasTherapist: "no", goals: ["track_feelings"], customGoals: [],
      lifeExperiences: [{ group: "daily_life_and_self", items: ["feel_stuck"] }], focusDetails: {},
      demoAge: "25_34", demoTherapyType: "", demoRegion: "United Kingdom", eligibility: true,
      ready: true, redirectAfter: "/find-support", savedAt: Date.now(),
    }));
    localStorage.setItem("theralink_role_intent", "client");

    render(<Onboarding />, { initialEntries: ["/onboarding"] });

    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(update.mock.calls[0][0]).toMatchObject({ nickname: "Ada", onboarding_completed: true, country: "United Kingdom" });
    expect(localStorage.getItem(GUEST_DRAFT_KEY)).toBeNull();
    await waitFor(() => expect(sessionStorage.getItem("theralink_welcome_confetti")).toBe("1"));
    expect(sessionStorage.getItem("theralink_confetti_fired_at")).toBeNull();
    expect(confetti).not.toHaveBeenCalled();
  });

  it("never completes an account for someone under 18, and shows them support instead", async () => {
    const update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    mockSupabaseClient.from.mockImplementation(() => ({
      update,
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    }) as never);
    localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify({
      step: 7, firstName: "Ada", hasTherapist: "no", goals: ["track_feelings"], customGoals: [],
      lifeExperiences: [{ group: "daily_life_and_self", items: ["feel_stuck"] }], focusDetails: {},
      demoAge: "under_18", demoTherapyType: "", demoRegion: "United Kingdom", eligibility: true,
      ready: true, savedAt: Date.now(),
    }));
    localStorage.setItem("theralink_crisis_country", "GB");
    localStorage.setItem("theralink_role_intent", "client");

    render(<Onboarding />, { initialEntries: ["/onboarding"] });

    expect(await screen.findByRole("heading", { name: "You deserve real support" })).toBeInTheDocument();
    // There is no way on from here, only Back to the age question.
    expect(screen.queryByRole("button", { name: /enter theralink|create my account/i })).toBeNull();
    expect(screen.queryByText(/Step \d of \d/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByRole("button", { name: "Under 18" })).toHaveAttribute("aria-pressed", "false");
    expect(update).not.toHaveBeenCalled();
  });
});
