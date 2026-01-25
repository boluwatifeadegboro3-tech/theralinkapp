import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import { PreSignupQuestionnaire } from "../PreSignupQuestionnaire";

// Mock useAnalytics
vi.mock("@/hooks/useAnalytics", () => ({
  useAnalytics: () => ({
    track: vi.fn(),
    trackPageView: vi.fn(),
  }),
}));

describe("PreSignupQuestionnaire", () => {
  const mockOnComplete = vi.fn();
  const mockOnGetHelp = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the first question", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    expect(screen.getByText("What brought you here today?")).toBeInTheDocument();
    expect(screen.getByText("1 of 7")).toBeInTheDocument();
  });

  it("displays all options for the first question", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    expect(screen.getByText("Feeling anxious or tense")).toBeInTheDocument();
    expect(screen.getByText("Overthinking / mental loops")).toBeInTheDocument();
    expect(screen.getByText("Feeling low or emotionally heavy")).toBeInTheDocument();
    expect(screen.getByText("Burnout or exhaustion")).toBeInTheDocument();
    expect(screen.getByText("Relationship stress")).toBeInTheDocument();
  });

  it("allows selecting an option", async () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    const option = screen.getByText("Feeling anxious or tense");
    fireEvent.click(option);

    // Check that the option is selected (has different styling)
    expect(option.closest("button")).toHaveClass("border-primary");
  });

  it("allows multi-select on first question", async () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    const option1 = screen.getByText("Feeling anxious or tense");
    const option2 = screen.getByText("Burnout or exhaustion");

    fireEvent.click(option1);
    fireEvent.click(option2);

    // Both should be selected
    expect(option1.closest("button")).toHaveClass("border-primary");
    expect(option2.closest("button")).toHaveClass("border-primary");
  });

  it("navigates to next question on Continue click", async () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    // Select an option first
    fireEvent.click(screen.getByText("Feeling anxious or tense"));

    // Click Continue
    fireEvent.click(screen.getByText("Continue"));

    // Should show second question
    await waitFor(() => {
      expect(
        screen.getByText("When things feel difficult, what usually happens for you?")
      ).toBeInTheDocument();
    });
    expect(screen.getByText("2 of 7")).toBeInTheDocument();
  });

  it("shows 'Something else...' option", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    expect(screen.getByText("Something else...")).toBeInTheDocument();
  });

  it("shows custom input when 'Something else...' is clicked", async () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    fireEvent.click(screen.getByText("Something else..."));

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Tell us more...")).toBeInTheDocument();
    });
  });

  it("allows going back to previous question", async () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    // Move to question 2
    fireEvent.click(screen.getByText("Feeling anxious or tense"));
    fireEvent.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByText("2 of 7")).toBeInTheDocument();
    });

    // Go back
    const backButton = screen.getByRole("button", { name: "" }); // Arrow back button
    fireEvent.click(backButton);

    await waitFor(() => {
      expect(screen.getByText("1 of 7")).toBeInTheDocument();
    });
  });

  it("allows skipping questions", async () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    // Click Skip
    fireEvent.click(screen.getByText(/Skip/));

    await waitFor(() => {
      expect(screen.getByText("2 of 7")).toBeInTheDocument();
    });
  });

  it("shows crisis help notice on first question", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    expect(
      screen.getByText(/THERALINK isn't designed for crisis support/)
    ).toBeInTheDocument();
  });

  it("calls onGetHelp when crisis link is clicked", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    const helpLink = screen.getByText("get immediate help");
    fireEvent.click(helpLink);

    expect(mockOnGetHelp).toHaveBeenCalledTimes(1);
  });

  it("shows progress bar", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    // Progress bar container should exist
    const progressBar = document.querySelector(".h-1.bg-muted");
    expect(progressBar).toBeInTheDocument();
  });

  it("displays multi-select hint for multi-select questions", () => {
    render(
      <PreSignupQuestionnaire
        onComplete={mockOnComplete}
        onGetHelp={mockOnGetHelp}
      />
    );

    expect(screen.getByText("Select all that apply")).toBeInTheDocument();
  });
});
