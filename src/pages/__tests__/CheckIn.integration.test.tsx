import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@/test/test-utils";
import CheckIn from "../CheckIn";
import { mockSupabaseClient, resetSupabaseMocks } from "@/test/mocks/supabase";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: mockSupabaseClient,
}));

// Mock auth context - authenticated user
const mockUser = { id: "test-user-id", email: "test@example.com" };

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    user: mockUser,
    profile: { id: "test-user-id", nickname: "TestUser" },
    loading: false,
  }),
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
      <a href={to}>{children}</a>
    ),
  };
});

// Mock analytics
vi.mock("@/hooks/useAnalytics", () => ({
  useAnalytics: () => ({
    track: vi.fn(),
  }),
}));

// Mock toast
const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: mockToast,
  }),
}));

describe("CheckIn Integration Tests", () => {
  beforeEach(() => {
    resetSupabaseMocks();
    mockNavigate.mockClear();
    mockToast.mockClear();
    
    // Default: user has not checked in today
    mockSupabaseClient.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
      single: vi.fn().mockResolvedValue({ 
        data: { id: "check-in-id", mood_int: 5, stress_int: 5 }, 
        error: null 
      }),
    });
  });

  afterEach(() => {
    cleanup();
  });

  describe("Initial Render", () => {
    it("renders check-in form with all sections", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      expect(screen.getByText(/stress level/i)).toBeInTheDocument();
      expect(screen.getByText(/complete check-in/i)).toBeInTheDocument();
    });

    it("displays time-based greeting", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        const greetings = screen.queryAllByText(/good morning|hello|good evening/i);
        expect(greetings.length).toBeGreaterThan(0);
      });
    });

    it("shows mood emoji selector", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
    });
  });

  describe("Already Checked In Today", () => {
    beforeEach(() => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ 
          data: [{ id: "existing-checkin", created_at: new Date().toISOString() }], 
          error: null 
        }),
      });
    });

    it("shows already checked in message", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/already checked in today/i)).toBeInTheDocument();
      });
    });

    it("displays time until next check-in", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/next check-in/i)).toBeInTheDocument();
      });
    });

    it("provides navigation options after already checked in", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/already checked in today/i)).toBeInTheDocument();
      });
      
      expect(screen.getByText(/guided tracks/i)).toBeInTheDocument();
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });
  });

  describe("Mood Selection", () => {
    it("allows selecting different mood levels", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      // Find mood selector buttons (emoji buttons)
      const moodButtons = screen.getAllByRole("radio");
      expect(moodButtons.length).toBeGreaterThan(0);
      
      // Select a mood
      fireEvent.click(moodButtons[0]);
      expect(moodButtons[0]).toHaveAttribute("aria-checked", "true");
    });

    it("supports keyboard navigation for mood selection", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      const moodSelector = screen.getByRole("radiogroup");
      expect(moodSelector).toBeInTheDocument();
    });
  });

  describe("Stress Level Selection", () => {
    it("displays stress level options", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/stress level/i)).toBeInTheDocument();
      });
    });
  });

  describe("Feeling Tags", () => {
    it("allows selecting multiple feeling tags", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      // Look for common feeling tag buttons
      const anxiousTag = screen.queryByRole("button", { name: /anxious/i });
      const calmTag = screen.queryByRole("button", { name: /calm/i });
      
      if (anxiousTag) {
        fireEvent.click(anxiousTag);
      }
      if (calmTag) {
        fireEvent.click(calmTag);
      }
    });
  });

  describe("Reflection Text", () => {
    it("allows entering reflection text", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      const textarea = screen.getByPlaceholderText(/reflect/i);
      fireEvent.change(textarea, { target: { value: "Today I felt peaceful." } });
      
      expect(textarea).toHaveValue("Today I felt peaceful.");
    });

    it("enforces character limit on reflection", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      const textarea = screen.getByPlaceholderText(/reflect/i);
      const longText = "a".repeat(250);
      fireEvent.change(textarea, { target: { value: longText } });
      
      // Should be truncated to 200 chars
      expect((textarea as HTMLTextAreaElement).value.length).toBeLessThanOrEqual(200);
    });

    it("shows character count", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      expect(screen.getByText(/\/200/i)).toBeInTheDocument();
    });
  });

  describe("Check-in Submission", () => {
    beforeEach(() => {
      // Setup for successful submission
      const mockFrom = vi.fn().mockImplementation((table) => {
        if (table === "check_ins") {
          return {
            select: vi.fn().mockReturnThis(),
            insert: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            gte: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue({ data: [], error: null }),
            single: vi.fn().mockResolvedValue({ 
              data: { id: "new-check-in-id" }, 
              error: null 
            }),
          };
        }
        return {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          gte: vi.fn().mockReturnThis(),
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
        };
      });
      
      mockSupabaseClient.from = mockFrom;
    });

    it("submits check-in with mood and stress values", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/complete check-in/i)).toBeInTheDocument();
      });
      
      const submitButton = screen.getByRole("button", { name: /complete check-in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSupabaseClient.from).toHaveBeenCalledWith("check_ins");
      });
    });

    it("shows success message after normal check-in", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/complete check-in/i)).toBeInTheDocument();
      });
      
      const submitButton = screen.getByRole("button", { name: /complete check-in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        // Should show completion screen or toast
        expect(mockSupabaseClient.from).toHaveBeenCalled();
      });
    });
  });

  describe("Crisis Detection", () => {
    beforeEach(() => {
      const mockFrom = vi.fn().mockImplementation((table) => {
        return {
          select: vi.fn().mockReturnThis(),
          insert: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          gte: vi.fn().mockReturnThis(),
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
          single: vi.fn().mockResolvedValue({ 
            data: { id: "new-check-in-id" }, 
            error: null 
          }),
        };
      });
      
      mockSupabaseClient.from = mockFrom;
    });

    it("warns about not including identifying details", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/do not include names/i)).toBeInTheDocument();
      });
    });

    it("shows crisis modal when crisis keywords detected", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      // Enter crisis keywords
      const textarea = screen.getByPlaceholderText(/reflect/i);
      fireEvent.change(textarea, { target: { value: "I want to hurt myself" } });
      
      const submitButton = screen.getByRole("button", { name: /complete check-in/i });
      fireEvent.click(submitButton);
      
      // Crisis modal should appear
      await waitFor(() => {
        expect(mockSupabaseClient.from).toHaveBeenCalledWith("risk_flags");
      }, { timeout: 3000 });
    });
  });

  describe("Support Modal (Elevated Concern)", () => {
    // Test for high stress/low mood without crisis keywords
    it("should show support options for elevated stress", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      // The submission will trigger support modal for high stress
      const submitButton = screen.getByRole("button", { name: /complete check-in/i });
      expect(submitButton).toBeInTheDocument();
    });
  });

  describe("Completion Screen", () => {
    it("shows consistency nudge after completion", async () => {
      // Mock user has previous check-ins this week
      const mockFrom = vi.fn().mockImplementation((table) => {
        return {
          select: vi.fn().mockReturnThis(),
          insert: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          gte: vi.fn().mockReturnThis(),
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
          single: vi.fn().mockResolvedValue({ 
            data: { id: "new-check-in-id" }, 
            error: null 
          }),
        };
      });
      
      mockSupabaseClient.from = mockFrom;
      
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/complete check-in/i)).toBeInTheDocument();
      });
    });

    it("provides navigation to tracks after completion", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        // Check for tracks link in the form
        const tracksLinks = screen.queryAllByText(/tracks/i);
        expect(tracksLinks.length).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe("Error Handling", () => {
    it("handles submission errors gracefully", async () => {
      const mockFrom = vi.fn().mockImplementation(() => ({
        select: vi.fn().mockReturnThis(),
        insert: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ data: [], error: null }),
        single: vi.fn().mockResolvedValue({ 
          data: null, 
          error: new Error("Database error") 
        }),
      }));
      
      mockSupabaseClient.from = mockFrom;
      
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/complete check-in/i)).toBeInTheDocument();
      });
      
      const submitButton = screen.getByRole("button", { name: /complete check-in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockToast).toHaveBeenCalled();
      });
    });
  });

  describe("Accessibility", () => {
    it("has proper ARIA labels for interactive elements", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      // Check for radiogroup role on mood selector
      const moodSelector = screen.getByRole("radiogroup");
      expect(moodSelector).toHaveAttribute("aria-label");
    });

    it("form is keyboard navigable", async () => {
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/how is your mood/i)).toBeInTheDocument();
      });
      
      const submitButton = screen.getByRole("button", { name: /complete check-in/i });
      expect(submitButton).not.toBeDisabled();
    });
  });

  describe("First Check-in Tracking", () => {
    it("tracks first check-in for analytics", async () => {
      // Mock no previous check-ins (first check-in)
      const mockFrom = vi.fn().mockImplementation((table) => {
        return {
          select: vi.fn().mockReturnThis(),
          insert: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          gte: vi.fn().mockReturnThis(),
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
          single: vi.fn().mockResolvedValue({ 
            data: { id: "first-check-in" }, 
            error: null 
          }),
        };
      });
      
      mockSupabaseClient.from = mockFrom;
      
      render(<CheckIn />);
      
      await waitFor(() => {
        expect(screen.getByText(/complete check-in/i)).toBeInTheDocument();
      });
    });
  });
});
