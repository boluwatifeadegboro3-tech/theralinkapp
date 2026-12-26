import { useState } from "react";
import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { LifeExperienceMore, LifeExperienceStep } from "../LifeExperienceStep";
import type { UserLifeExperience } from "@/lib/lifeExperiences";

function Wrapper() {
  const [value, setValue] = useState<UserLifeExperience[]>([]);
  return <LifeExperienceStep value={value} onChange={setValue} />;
}

function More({ value }: { value: UserLifeExperience[] }) {
  const [details, setDetails] = useState<Record<string, string>>({});
  return <LifeExperienceMore value={value} details={details} onDetailsChange={setDetails} />;
}

describe("LifeExperienceStep accessibility", () => {
  it("has no axe violations with every group collapsed (the default)", async () => {
    const { container } = render(<Wrapper />);
    expect(screen.getByText("Daily life and self")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations with a group open, an item selected, and the custom-add row used", async () => {
    const { container } = render(<Wrapper />);

    // Open the first group — its items and the custom-add row only exist
    // in the DOM once expanded, which is where violations hide.
    fireEvent.click(screen.getByText("Daily life and self"));
    const item = await screen.findByText("My mind feels busy and won't switch off");

    // Choosing never opens a writing box here: a few more words have their own screen.
    fireEvent.click(item);
    expect(screen.getByRole("button", { name: "My mind feels busy and won't switch off" })).toHaveAttribute("aria-pressed", "true");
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
    expect(screen.getByRole("heading", { name: "Would you like to say a little more?" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("The night shifts"), { target: { value: "Since May." } });
    expect(screen.getByLabelText("The night shifts")).toHaveValue("Since May.");
    expect(screen.getByLabelText("My mind feels busy and won't switch off")).toHaveValue("");
    expect(await axe(container)).toHaveNoViolations();
  });
});
