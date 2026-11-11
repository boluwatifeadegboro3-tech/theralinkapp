import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import { PreSignupQuestionnaire } from "../PreSignupQuestionnaire";

vi.mock("@/hooks/useAnalytics", () => ({
  useAnalytics: () => ({ track: vi.fn(), trackPageView: vi.fn() }),
}));

describe("PreSignupQuestionnaire", () => {
  const onComplete = vi.fn();
  const renderQ = () => render(<PreSignupQuestionnaire onComplete={onComplete} />);

  beforeEach(() => vi.clearAllMocks());

  it("starts with the role question as step 1 of 4", () => {
    renderQ();
    expect(screen.getByText("What best describes you?")).toBeInTheDocument();
    expect(screen.getByText("1 of 4")).toBeInTheDocument();
  });

  it("shows every role option", () => {
    renderQ();
    for (const label of [
      "I'm a therapist or clinician",
      "I'm a counsellor or psychologist",
      "I'm a coach or wellness professional",
      "I'm a client seeking support",
      "I represent a clinic or organisation",
      "Just exploring Theralink",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("keeps Continue disabled until a role is chosen", () => {
    renderQ();
    expect(screen.getByRole("button", { name: /Continue/ })).toBeDisabled();
    fireEvent.click(screen.getByText("I'm a client seeking support"));
    expect(screen.getByRole("button", { name: /Continue/ })).toBeEnabled();
  });

  it("sends a client to the client questions", async () => {
    renderQ();
    fireEvent.click(screen.getByText("I'm a client seeking support"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("What brings you to Theralink?")).toBeInTheDocument());
    expect(screen.getByText("2 of 4")).toBeInTheDocument();
    expect(screen.getByText("Select all that apply")).toBeInTheDocument();
  });

  it("sends a therapist to the practice questions", async () => {
    renderQ();
    fireEvent.click(screen.getByText("I'm a therapist or clinician"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("What describes your practice today?")).toBeInTheDocument());
  });

  it("goes back to the previous question", async () => {
    renderQ();
    fireEvent.click(screen.getByText("I'm a client seeking support"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("2 of 4")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    await waitFor(() => expect(screen.getByText("1 of 4")).toBeInTheDocument());
  });

  it("shows a custom input for 'Something else...'", async () => {
    renderQ();
    fireEvent.click(screen.getByText("Something else..."));
    await waitFor(() => expect(screen.getByPlaceholderText("Tell us more...")).toBeInTheDocument());
  });
});
