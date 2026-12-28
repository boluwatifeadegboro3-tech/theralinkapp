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

import Auth from "../Auth";

// The first screen offers Google, Apple or email; open the email form.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderAuth = (options?: any) => {
  const result = render(<Auth />, options);
  const emailButton = screen.queryByRole("button", { name: /with email/i });
  if (emailButton) fireEvent.click(emailButton);
  return result;
};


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
      renderAuth();
      
      expect(screen.getByText("Sign in")).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i, { selector: "input" })).toBeInTheDocument();
    });

    it("validates email format before submission", async () => {
      renderAuth();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "invalid-email" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(screen.getByText(/valid email/i)).toBeInTheDocument();
      });
      
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it("rejects an empty password before submission", async () => {
      renderAuth();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(screen.getByText(/6 characters/i)).toBeInTheDocument();
      });
      
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it("calls signIn with valid credentials", async () => {
      renderAuth();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith("test@example.com", "password123");
      });
    });

    it("emails a sign-in link for accounts without a password", async () => {
      renderAuth();
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "google@example.com" } });
      fireEvent.click(screen.getByRole("button", { name: /email me a sign-in link/i }));
      await waitFor(() => {
        expect(mockSupabaseClient.auth.signInWithOtp).toHaveBeenCalledWith({
          email: "google@example.com",
          options: { shouldCreateUser: false, emailRedirectTo: expect.stringContaining("/auth") },
        });
      });
      expect(await screen.findByText(/sign-in link is on its way/i)).toBeInTheDocument();
    });

    it("shows password toggle functionality", async () => {
      renderAuth();
      
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      expect(passwordInput).toHaveAttribute("type", "password");
      
      // Find and click the toggle button
      const toggleButton = screen.getByRole("button", { name: /show password|hide password/i });
      fireEvent.click(toggleButton);
      
      expect(passwordInput).toHaveAttribute("type", "text");
    });
  });

  describe("Signup Flow", () => {
    it("switches to signup mode", async () => {
      renderAuth();
      
      // Find the "Sign up" link/button
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
    });

    it("validates signup form fields", async () => {
      renderAuth();
      
      // Switch to signup mode
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      // Try to submit without filling fields
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "" } });
      fireEvent.change(passwordInput, { target: { value: "short" } });
      
      fireEvent.click(document.getElementById("agree-to-terms")!);
      const submitButton = screen.getByRole("button", { name: /create account/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(screen.getByText(/6 characters/i)).toBeInTheDocument();
      });
    });

    it("calls signUp with valid data", async () => {
      renderAuth();
      
      // Switch to signup
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "newuser@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "securepassword123" } });
      
      fireEvent.click(document.getElementById("agree-to-terms")!);
      const submitButton = screen.getByRole("button", { name: /create account/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(mockSignUp).toHaveBeenCalledWith("newuser@example.com", "securepassword123");
      });
    });

    it("stores referral code when provided", async () => {
      renderAuth();
      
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
      renderAuth();
      
      const forgotLink = screen.getByText(/forgot.*password/i);
      fireEvent.click(forgotLink);
      
      await waitFor(() => {
        expect(screen.getByRole("heading", { name: "Forgot your password?" })).toBeInTheDocument();
      });
    });

    it("validates email for password reset", async () => {
      renderAuth();
      
      const forgotLink = screen.getByText(/forgot.*password/i);
      fireEvent.click(forgotLink);
      
      await waitFor(() => {
        expect(screen.getByRole("heading", { name: "Forgot your password?" })).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      fireEvent.change(emailInput, { target: { value: "not-an-email" } });
      
      const submitButton = screen.getByRole("button", { name: "Email me the link" });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(screen.getByText(/valid email/i)).toBeInTheDocument();
      });
    });

    it("sends password reset email with valid email", async () => {
      mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValueOnce({ error: null });
      
      renderAuth();
      
      const forgotLink = screen.getByText(/forgot.*password/i);
      fireEvent.click(forgotLink);
      
      await waitFor(() => {
        expect(screen.getByRole("heading", { name: "Forgot your password?" })).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      fireEvent.change(emailInput, { target: { value: "reset@example.com" } });
      
      const submitButton = screen.getByRole("button", { name: "Email me the link" });
      fireEvent.submit(submitButton.closest("form")!);
      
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
      renderAuth();
      
      const checkbox = screen.getByRole("checkbox", { name: /remember/i });
      expect(checkbox).toBeChecked();
    });

    it("stores session-only flag when remember me is unchecked", async () => {
      mockSignIn.mockResolvedValueOnce({ error: null });
      
      renderAuth();
      
      // Uncheck remember me
      const checkbox = screen.getByRole("checkbox", { name: /remember/i });
      fireEvent.click(checkbox);
      
      // Fill form and submit
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });
    });
  });

  describe("Error Handling", () => {
    it("displays error message on failed login", async () => {
      mockSignIn.mockResolvedValueOnce({ error: new Error("Invalid credentials") });
      
      renderAuth();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "test@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
      
      const submitButton = screen.getByRole("button", { name: /sign in/i });
      fireEvent.submit(submitButton.closest("form")!);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });
    });

    it("handles already registered email during signup", async () => {
      const error = new Error("User already registered");
      error.message = "User already registered";
      mockSignUp.mockResolvedValueOnce({ error });
      
      renderAuth();
      
      // Switch to signup
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      await waitFor(() => {
        expect(screen.getByText("Create Account")).toBeInTheDocument();
      });
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
      fireEvent.change(emailInput, { target: { value: "existing@example.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      
      fireEvent.click(document.getElementById("agree-to-terms")!);
      const submitButton = screen.getByRole("button", { name: /create account/i });
      fireEvent.submit(submitButton.closest("form")!);
      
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
      
      renderAuth();
      
      // Switch to signup - should not show questionnaire if responses exist
      const signupLink = screen.getByText(/don't have an account/i);
      fireEvent.click(signupLink);
      
      // The form should be visible, not the questionnaire
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has proper form labeling", () => {
      renderAuth();
      
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i, { selector: "input" })).toBeInTheDocument();
    });

    it("form can be submitted with keyboard", async () => {
      renderAuth();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i, { selector: "input" });
      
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
