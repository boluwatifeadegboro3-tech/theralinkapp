import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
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

// Mock translations
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "login.title": "Welcome Back",
        "login.subtitle": "Sign in to your account",
        "login.email": "Email",
        "login.password": "Password",
        "login.submit": "Sign In",
        "login.signupLink": "Sign up",
        "login.rememberMe": "Remember me",
        "login.emailPlaceholder": "you@example.com",
        "login.passwordPlaceholder": "••••••••",
        "signup.title": "Create Account",
        "signup.submit": "Create Account",
      };
      return translations[key] || key;
    },
    i18n: { changeLanguage: vi.fn() },
  }),
}));

import Auth from "@/pages/Auth";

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
    render(<Auth />, { initialEntries: ["/auth"] });
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("renders signup form when mode=signup", () => {
    render(<Auth />, { initialEntries: ["/auth?mode=signup"] });
    // Use getAllByText since title and button both say "Create Account"
    const elements = screen.getAllByText("Create Account");
    expect(elements.length).toBeGreaterThan(0);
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

    render(<Auth />, { initialEntries: ["/auth"] });

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("test@example.com", "password123");
    });
  });

  it("shows loading state when auth is loading", () => {
    mockUseAuth.mockReturnValue({ user: null, profile: null, loading: true, signUp: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), refreshProfile: vi.fn() });
    render(<Auth />, { initialEntries: ["/auth"] });
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it("shows remember me checkbox", () => {
    render(<Auth />, { initialEntries: ["/auth"] });
    expect(screen.getByText("Remember me")).toBeInTheDocument();
  });
});
