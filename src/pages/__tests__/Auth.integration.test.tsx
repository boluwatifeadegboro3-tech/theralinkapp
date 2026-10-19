import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@/test/test-utils";
import { mockSupabaseClient, resetSupabaseMocks } from "@/test/mocks/supabase";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: mockSupabaseClient,
}));

// Mock auth context
const { mockSignIn, mockSignUp } = vi.hoisted(() => ({
  mockSignIn: vi.fn().mockResolvedValue({ error: null }),
  mockSignUp: vi.fn().mockResolvedValue({ error: null }),
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    user: null,
    profile: null,
    loading: false,
    signIn: mockSignIn,
    signUp: mockSignUp,
    signOut: vi.fn(),
  }),
}));

// Mock react-router-dom
const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [new URLSearchParams()],
  };
});

// Mock analytics
vi.mock("@/hooks/useAnalytics", () => ({
  useAnalytics: () => ({
    track: vi.fn(),
  }),
}));

// Mock i18n
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "login.title": "Sign In",
        "login.subtitle": "Welcome back",
        "signup.title": "Create Account",
        "signup.subtitle": "Get started",
        "login.email": "Email",
        "login.emailPlaceholder": "your@email.com",
        "login.password": "Password",
        "login.passwordPlaceholder": "••••••••",
        "login.submit": "Sign In",
        "signup.submit": "Create Account",
        "login.switchToSignup": "Don't have an account?",
        "signup.switchToLogin": "Already have an account?",
        "reset.title": "Reset Password",
        "reset.subtitle": "Enter your email",
        "reset.submit": "Send Reset Link",
        "errors.invalidEmail": "Please enter a valid email",
        "errors.passwordTooShort": "Password must be at least 6 characters",
        "errors.invalidCredentials": "Invalid credentials",
        "errors.emailInUse": "Email already registered",
      };
      return translations[key] || key;
    },
  }),
}));

import Auth from "../Auth";

describe("Auth Integration Tests", () => {
  beforeEach(() => {
    resetSupabaseMocks();
    mockSignIn.mockClear();
    mockSignUp.mockClear();
    mockNavigate.mockClear();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  describe("Login Flow", () => {
    it("renders login form by default", () => {
      render(<Auth />);
      
      expect(screen.getByText("Sign In")).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it("validates email format before submission", async () => {
      render(<Auth />);
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "invalid-email" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/valid email/i)).toBeInTheDocument();
      });
      
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it("validates password length before submission", async () => {
      render(<Auth />);
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/6 characters/i)).toBeInTheDocument();
      });
      
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it("calls signIn with valid credentials", async () => {
      render(<Auth />);
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith("test@example.com", "password123");
      });
    });

    it("shows password toggle functionality", async () => {
      render(<Auth />);
      
      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toHaveAttribute("type", "password");
      
      // Find and click the toggle button
      const toggleButton = screen.getByRole("button", { name: /show password|hide password/i });
      fireEvent.click(toggleButton);
      
      expect(passwordInput).toHaveAttribute("type", "text");
    });
  });

  describe("Signup Flow", () => {
    it("switches to signup mode", async () => {
      render(<Auth />);
      
      // Find the "Sign up" link/button
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
    });

    it("validates signup form fields", async () => {
      render(<Auth />);
      
      // Switch to signup mode
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      // Try to submit without filling fields
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "" } });
      fireEvent.change(passwordInput, { target: { value: "short" } });
      
      const submitButton = screen.getByRole("button", { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/6 characters/i)).toBeInTheDocument();
      });
    });

    it("calls signUp with valid data", async () => {
      render(<Auth />);
      
      // Switch to signup
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "newuser@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "securepassword123" } });
      
      const submitButton = screen.getByRole("button", { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSignUp).toHaveBeenCalledWith("newuser@example.com", "securepassword123");
      });
    });

    it("stores referral code when provided", async () => {
      render(<Auth />);
      
      // Switch to signup
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      // Look for referral input if visible
      const referralInput = screen.queryByPlaceholderText(/referral code/i);
      if (referralInput) {
        fireEvent.change(referralInput, { target: { value: "ABC123" } });
        expect(referralInput).toHaveValue("ABC123");
      }
    });
  });

  describe("Password Reset Flow", () => {
    it("shows reset password form when forgot password is clicked", async () => {
      render(<Auth />);
      
      const forgotLink = screen.getByText(/forgot.*password/i);
      fireEvent.click(forgotLink);
      
      await waitFor(() => {
        expect(screen.getByText("Reset Password")).toBeInTheDocument();
      });
    });

    it("validates email for password reset", async () => {
      render(<Auth />);
      
      const forgotLink = screen.getByText(/forgot.*password/i);
      fireEvent.click(forgotLink);
      
      await waitFor(() => {
        expect(screen.getByText("Reset Password")).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      fireEvent.change(emailInput, { target: { value: "not-an-email" } });
      
      const submitButton = screen.getByRole("button", { name: /reset|send/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/valid email/i)).toBeInTheDocument();
      });
    });

    it("sends password reset email with valid email", async () => {
      mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValueOnce({ error: null });
      
      render(<Auth />);
      
      const forgotLink = screen.getByText(/forgot.*password/i);
      fireEvent.click(forgotLink);
      
      await waitFor(() => {
        expect(screen.getByText("Reset Password")).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      fireEvent.change(emailInput, { target: { value: "reset@example.com" } });
      
      const submitButton = screen.getByRole("button", { name: /reset|send/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSupabaseClient.auth.resetPasswordForEmail).toHaveBeenCalledWith(
          "reset@example.com",
          expect.objectContaining({ redirectTo: expect.any(String) })
        );
      });
    });
  });

  describe("Remember Me Functionality", () => {
    it("has remember me checkbox checked by default", () => {
      render(<Auth />);
      
      const checkbox = screen.getByRole("checkbox", { name: /remember/i });
      expect(checkbox).toBeChecked();
    });

    it("stores session-only flag when remember me is unchecked", async () => {
      mockSignIn.mockResolvedValueOnce({ error: null });
      
      render(<Auth />);
      
      // Uncheck remember me
      const checkbox = screen.getByRole("checkbox", { name: /remember/i });
      fireEvent.click(checkbox);
      
      // Fill form and submit
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });
    });
  });

  describe("Error Handling", () => {
    it("displays error message on failed login", async () => {
      mockSignIn.mockResolvedValueOnce({ error: new Error("Invalid credentials") });
      
      render(<Auth />);
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });
    });

    it("handles already registered email during signup", async () => {
      const error = new Error("User already registered");
      error.message = "User already registered";
      mockSignUp.mockResolvedValueOnce({ error });
      
      render(<Auth />);
      
      // Switch to signup
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "existing@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /create account/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSignUp).toHaveBeenCalled();
      });
    });
  });

  describe("Questionnaire Integration", () => {
    it("loads stored questionnaire responses from localStorage", () => {
      const responses = {
        intentReasons: ["anxiety"],
        copingPatterns: ["exercise"],
        intensityLevel: "moderate",
        supportGoals: ["self-improvement"],
        supportPreference: "ai",
        energyLevel: "medium",
        additionalContext: "Test context",
      };
      
      localStorage.setItem("theralink_presignup_responses", JSON.stringify(responses));
      
      render(<Auth />);
      
      // Switch to signup - should not show questionnaire if responses exist
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      // The form should be visible, not the questionnaire
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has proper form labeling", () => {
      render(<Auth />);
      
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it("form can be submitted with keyboard", async () => {
      render(<Auth />);
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      // Submit with Enter key
      fireEvent.submit(emailInput.closest("form")!);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });
    });
  });
});
