import { axe } from "jest-axe";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@/test/test-utils";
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

// Mock useAnalytics
vi.mock("@/hooks/useAnalytics", () => ({
  useAnalytics: () => ({
    track: vi.fn(),
    trackPageView: vi.fn(),
  }),
}));

// Mock useToast
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

import Auth from "@/pages/Auth";

// The first screen offers Google, Apple or email; open the email form.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderAuth = (options?: any) => {
  const result = render(<Auth />, options);
  // Creating an account needs the Terms and Privacy agreement first.
  const agree = document.getElementById("agree-to-terms-welcome");
  if (agree) fireEvent.click(agree);
  const emailButton = screen.queryByRole("button", { name: /with email/i });
  if (emailButton) fireEvent.click(emailButton);
  return result;
};


describe("Auth Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: null,
      session: null,
      profile: null,
      userRole: null,
      loading: false,
      signUp: vi.fn().mockResolvedValue({ error: null }),
      signIn: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn(),
      refreshProfile: vi.fn(),
    });
  });

  it("renders login form by default", () => {
    renderAuth({ initialEntries: ["/auth"] });
    expect(screen.getByRole("heading", { level: 2 }).textContent).toMatch(/welcome back/i);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("asks only for an email and password once the terms are ticked on the screen before", async () => {
    localStorage.setItem("theralink_draft_onboarding_guest", JSON.stringify({ step: 5, firstName: "Ada", demoAge: "adult", eligibility: true, ready: true, savedAt: Date.now() }));
    const { container } = renderAuth({ initialEntries: ["/auth?mode=signup"] });
    expect(screen.getByRole("heading", { level: 2, name: "Create your account" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByText(/are you a therapist/i)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    localStorage.clear();
  });

  it("still asks for the terms, and leaves the box there once ticked, when the form was opened to sign in", () => {
    renderAuth({ initialEntries: ["/auth?email=ada@example.com"] });
    fireEvent.click(screen.getByText(/don't have an account/i));
    fireEvent.click(document.getElementById("agree-to-terms")!);
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(screen.getByText(/already have an account/i)).toHaveTextContent("Sign in");
  });

  it("keeps sign-up closed until the Terms and Privacy agreement is ticked", () => {
    render(<Auth />, { initialEntries: ["/auth?mode=signup"] });
    fireEvent.click(screen.getByRole("button", { name: /sign up with email/i }));
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy-policy");
    fireEvent.click(document.getElementById("agree-to-terms-welcome")!);
    fireEvent.click(screen.getByRole("button", { name: /sign up with email/i }));
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("does not ask returning people to agree to terms on the log in tab", () => {
    render(<Auth />, { initialEntries: ["/auth"] });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue with google/i })).toBeEnabled();
  });

  it("keeps every sign-up method locked until the terms are ticked", () => {
    render(<Auth />, { initialEntries: ["/auth?mode=signup"] });
    expect(screen.getByRole("button", { name: /continue with google/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /continue with apple/i })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByRole("button", { name: /continue with google/i })).toBeEnabled();
  });

  it("calls signIn with correct credentials", async () => {
    const mockSignIn = vi.fn().mockResolvedValue({ error: null });
    mockUseAuth.mockReturnValue({
      user: null,
      profile: null,
      loading: false,
      signUp: vi.fn(),
      signIn: mockSignIn,
      signOut: vi.fn(),
      refreshProfile: vi.fn(),
    });

    renderAuth({ initialEntries: ["/auth"] });

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("test@example.com", "password123");
    });
  });

  it("does not allow sign-in submissions while the session is being checked", () => {
    const signIn = vi.fn();
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: true, signUp: vi.fn(), signIn, signOut: vi.fn(), refreshProfile: vi.fn() });
    renderAuth({ initialEntries: ["/auth"] });
    expect(screen.queryByRole('button', { name: 'Sign in' })).not.toBeInTheDocument();
    expect(signIn).not.toHaveBeenCalled();
  });

  it("trims only the email and preserves the exact password", async () => {
    const signIn = vi.fn().mockResolvedValue({ error: null });
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn, signUp: vi.fn() });
    renderAuth({ initialEntries: ["/auth"] });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), { target: { value: " test@example.com " } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: " secret " } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(signIn).toHaveBeenCalledWith("test@example.com", " secret "));
  });

  it("shows remember me checkbox", () => {
    renderAuth({ initialEntries: ["/auth"] });
    expect(screen.getByText("Remember me")).toBeInTheDocument();
  });

  it("offers urgent help without signing in, with no accessibility faults", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    const { container } = render(<Auth />, { initialEntries: ["/auth"] });
    expect(screen.getByText(/In danger right now\?/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get help now" })).toHaveAttribute("href", "/get-help");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("the email form is ready for saved passwords and free of accessibility faults", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    const { container } = renderAuth({ initialEntries: ["/auth"] });
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByRole("link", { name: "Get help now" })).toHaveAttribute("href", "/get-help");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("asking for a sign-in link without an email says so and goes to the email box", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    const { container } = renderAuth({ initialEntries: ["/auth"] });
    fireEvent.click(screen.getByRole("button", { name: "Email me a sign-in link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/valid email/i);
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/valid email/i);
    expect(await axe(container)).toHaveNoViolations();
  });

  const failSignIn = async (error: object) => {
    const signIn = vi.fn().mockResolvedValue({ error });
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn, signUp: vi.fn() });
    const { container } = renderAuth({ initialEntries: ["/auth"] });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrongpass" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await screen.findByRole("alert");
    return container;
  };

  it("a wrong password says so once, beside the box, and keeps only what helps", async () => {
    const container = await failSignIn({ code: "invalid_credentials", status: 400 });
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("That email and password don't match.");
    expect(screen.getByRole("button", { name: "Email me a sign-in link" })).toBeInTheDocument();
    expect(screen.queryByText("Remember me")).not.toBeInTheDocument();
    expect(screen.queryByText(/don't have an account/i)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  });

  it("no connection is never called a wrong password", async () => {
    await failSignIn({ name: "AuthRetryableFetchError", status: 0 });
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent(/could not connect/i);
    expect(screen.getByText("Remember me")).toBeInTheDocument();
  });

  it("a sent sign-in link gets its own screen, and Back returns to the form", async () => {
    const send = vi.fn().mockResolvedValue({ error: null });
    (mockSupabaseClient.auth as unknown as { signInWithOtp: typeof send }).signInWithOtp = send;
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    renderAuth({ initialEntries: ["/auth"] });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Email me a sign-in link" }));
    expect(await screen.findByRole("heading", { name: "Check your inbox" })).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ email: "ada@example.com" }));
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
  });

  it("after sign-up, the confirmation email can be sent again, and Back keeps the address", async () => {
    vi.useFakeTimers();
    try {
      const resend = vi.fn().mockResolvedValue({ error: { name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" } });
      (mockSupabaseClient.auth as unknown as { resend: typeof resend }).resend = resend;
      const signUp = vi.fn().mockResolvedValue({ error: null, data: { user: null, session: null } });
      mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp });
      renderAuth({ initialEntries: ["/auth?mode=signup&role=client"] });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
      fireEvent.change(screen.getByLabelText("Password"), { target: { value: "quiet-river-29" } });
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Create account" })); });
      expect(screen.getByRole("heading", { name: "Check your inbox" })).toBeInTheDocument();
      expect(screen.getByText(/to finish creating your account/)).toHaveTextContent("ada@example.com");

      for (let i = 0; i < 60; i += 1) act(() => { vi.advanceTimersByTime(1000); });
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Send again" })); });
      expect(resend).toHaveBeenCalledWith(expect.objectContaining({ type: "signup", email: "ada@example.com" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Please check your connection and try again.");

      fireEvent.click(screen.getByRole("button", { name: "Back" }));
      expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
      expect(screen.queryByRole("alert")).toBeNull();

      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Create account" })); });
      fireEvent.click(screen.getByRole("button", { name: "Already have an account? Sign in" }));
      expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
    } finally { vi.useRealTimers(); }
  });

  it("forgot password keeps the email, has one way back, and says plainly what went wrong", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValueOnce({ error: { name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" } });
    const { container } = renderAuth({ initialEntries: ["/auth"] });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    expect(screen.getByRole("heading", { name: "Forgot your password?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
    expect(screen.queryByText("Back to login")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Email me the link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Please check your connection and try again.");
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("a sent password link gets the same screen, and Back returns to forgot password", async () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValueOnce({ error: null });
    renderAuth({ initialEntries: ["/auth?mode=reset"] });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " ada@example.com " } });
    fireEvent.click(screen.getByRole("button", { name: "Email me the link" }));
    expect(await screen.findByRole("heading", { name: "Check your inbox" })).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByText(/If you have an account/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { name: "Forgot your password?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
  });

  it("Back from a direct forgot-password link opens the sign-in form", () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: false, signIn: vi.fn(), signUp: vi.fn() });
    render(<Auth />, { initialEntries: ["/auth?mode=reset"] });
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });
});
