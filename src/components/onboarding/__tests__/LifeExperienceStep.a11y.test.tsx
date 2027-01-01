import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { LifeExperienceMore, LifeExperienceStep, areasWithoutWords } from "../LifeExperienceStep";
import type { UserLifeExperience } from "@/lib/lifeExperiences";

function Wrapper() {
  const [value, setValue] = useState<UserLifeExperience[]>([]);
  return <LifeExperienceStep value={value} onChange={setValue} />;
}

function More({ value }: { value: UserLifeExperience[] }) {
  const [details, setDetails] = useState<Record<string, string>>({});
  return <LifeExperienceMore value={value} details={details} onDetailsChange={setDetails} />;
}

describe("words for every focus area", () => {
  const value: UserLifeExperience[] = [{ group: "daily_life_and_self", items: ["feel_stuck"] }];
  it("knows which areas still have none", () => {
    expect(areasWithoutWords(value, {})).toHaveLength(1);
    expect(areasWithoutWords(value, { feel_stuck: "  " })).toHaveLength(1);
    expect(areasWithoutWords(value, { feel_stuck: "Since I left my job" })).toHaveLength(0);
  });
  it("opens the one that was missed, says why, and accepts not being sure", async () => {
    const onDetailsChange = vi.fn();
    const { container } = render(<LifeExperienceMore value={value} details={{}} onDetailsChange={onDetailsChange} askFor={{ id: "feel_stuck" }} />);
    expect(screen.getByRole("alert")).toHaveTextContent("A few words are enough.");
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "I'm not sure yet" }));
    expect(onDetailsChange).toHaveBeenCalledWith(expect.objectContaining({ feel_stuck: "I'm not sure yet" }));
  });
});

describe("LifeExperienceStep accessibility", () => {
  it("offers six common feelings first, with the headings closed behind Something else", async () => {
    const { container } = render(<Wrapper />);
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(6);
    expect(screen.queryByText("Daily life and self")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sleep has stopped working" }));
    expect(screen.getByRole("button", { name: "Sleep has stopped working", pressed: true })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("starts open where an earlier choice is, and says how many when closed", () => {
    render(<LifeExperienceStep value={[{ group: "daily_life_and_self", items: ["feel_overwhelmed"] }, { group: "anxiety_and_fear", items: ["panic_attacks"] }]} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /panic attacks/i, pressed: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Something else" }));
    expect(screen.queryByRole("button", { name: /panic attacks/i })).toBeNull();
    expect(screen.getByText("Chosen: 1")).toBeInTheDocument();
  });

  it("has no axe violations with every group collapsed", async () => {
    const { container } = render(<Wrapper />);
    fireEvent.click(screen.getByRole("button", { name: "Something else" }));
    expect(screen.getByText("Daily life and self")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations with a group open, an item selected, and the custom-add row used", async () => {
    const { container } = render(<Wrapper />);

    // Open the first group — its items and the custom-add row only exist
    // in the DOM once expanded, which is where violations hide.
    fireEvent.click(screen.getByRole("button", { name: "Something else" }));
    fireEvent.click(screen.getByText("Daily life and self"));
    // The common ones are offered once, above, and not repeated in their heading.
    expect(screen.getAllByText("My mind feels busy and won't switch off")).toHaveLength(1);
    const item = await screen.findByText("I feel stuck");

    // Choosing never opens a writing box here: a few more words have their own screen.
    fireEvent.click(item);
    expect(screen.getByRole("button", { name: "I feel stuck" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByPlaceholderText(/What is happening/i)).toBeNull();
    expect(screen.getByText("Chosen: 1")).toBeInTheDocument();

    // Add a free-text custom item via the input + Add button.
    const customInput = screen.getByPlaceholderText(/Add your own/i);
    fireEvent.change(customInput, { target: { value: "Something very specific" } });
    fireEvent.click(screen.getByRole("button", { name: /Add/i }));
    await screen.findByText("Something very specific");

    expect(await axe(container)).toHaveNoViolations();
  });

  it("asks for a few more words on its own screen, one box per choice, with no axe violations", async () => {
    const { container } = render(<More value={[{ group: "daily_life_and_self", items: ["mind_wont_switch_off", "custom:The night shifts"] }]} />);
    expect(screen.getByRole("heading", { name: "Tell us a little more" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "The night shifts" }));
    fireEvent.change(screen.getByLabelText("The night shifts"), { target: { value: "Since May." } });
    expect(screen.getByLabelText("The night shifts")).toHaveValue("Since May.");
    fireEvent.click(screen.getByRole("button", { name: /My mind feels busy/ }));
    expect(screen.getByLabelText("My mind feels busy and won't switch off")).toHaveValue("");
    // One box at a time; what was written stays on its line.
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.getByRole("button", { name: /The night shifts/ })).toHaveTextContent("Since May.");
    expect(await axe(container)).toHaveNoViolations();
  });
});
