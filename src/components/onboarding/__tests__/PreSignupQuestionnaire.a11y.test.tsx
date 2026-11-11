import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { PreSignupQuestionnaire } from "../PreSignupQuestionnaire";

vi.mock("@/hooks/useAnalytics", () => ({
  useAnalytics: () => ({ track: vi.fn(), trackPageView: vi.fn() }),
}));

describe("PreSignupQuestionnaire accessibility", () => {
  const renderQ = () => render(<PreSignupQuestionnaire onComplete={vi.fn()} />);

  it("has no axe violations on the first question, with an option selected and Continue enabled", async () => {
    const { container } = renderQ();
    fireEvent.click(screen.getByText("I'm a client seeking support"));
    expect(screen.getByRole("button", { name: /Continue/ })).toBeEnabled();

    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations on a multi-select question with a prior answer, the custom input open, and the Back button showing", async () => {
    const { container } = renderQ();
    fireEvent.click(screen.getByText("I'm a client seeking support"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("What brings you to Theralink?")).toBeInTheDocument());

    // Select a couple of multi-select options and open the free-text
    // "Something else" field — both toggle real conditional branches.
    fireEvent.click(screen.getByText("Anxiety & worry"));
    fireEvent.click(screen.getByText("Stress & burnout"));
    fireEvent.click(screen.getByText("Something else..."));
    await waitFor(() => expect(screen.getByPlaceholderText("Tell us more...")).toBeInTheDocument());
    fireEvent.change(screen.getByPlaceholderText("Tell us more..."), { target: { value: "A note" } });

    // The Back button (icon-only) must be reachable by its accessible name.
    expect(screen.getByRole("button", { name: "Previous step" })).toBeInTheDocument();

    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations on the open-text question with text entered", async () => {
    const { container } = renderQ();
    fireEvent.click(screen.getByText("I'm a client seeking support"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("What brings you to Theralink?")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Anxiety & worry"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("What kind of support are you looking for?")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Self-guided tools & exercises"));
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    await waitFor(() => expect(screen.getByText("Anything you'd like us to know before you start?")).toBeInTheDocument());

    fireEvent.change(screen.getByPlaceholderText(/share anything that would help/i), {
      target: { value: "Looking forward to getting started." },
    });

    expect(await axe(container)).toHaveNoViolations();
  });
});
