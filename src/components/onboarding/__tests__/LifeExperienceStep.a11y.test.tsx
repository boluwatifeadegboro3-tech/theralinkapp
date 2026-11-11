import { useState } from "react";
import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { LifeExperienceStep } from "../LifeExperienceStep";
import type { UserLifeExperience } from "@/lib/lifeExperiences";

function Wrapper() {
  const [value, setValue] = useState<UserLifeExperience[]>([]);
  const [details, setDetails] = useState<Record<string, string>>({});
  return <LifeExperienceStep value={value} onChange={setValue} details={details} onDetailsChange={setDetails} />;
}

describe("LifeExperienceStep accessibility", () => {
  it("has no axe violations with every group collapsed (the default)", async () => {
    const { container } = render(<Wrapper />);
    expect(screen.getByText("Daily life and self")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations with a group open, an item selected, its detail note shown, and the custom-add row used", async () => {
    const { container } = render(<Wrapper />);

    // Open the first group — its items and the custom-add row only exist
    // in the DOM once expanded, which is where violations hide.
    fireEvent.click(screen.getByText("Daily life and self"));
    const item = await screen.findByText("My mind feels busy and won't switch off");

    // Select it, which reveals its optional detail textarea.
    fireEvent.click(item);
    const detailBox = await screen.findByPlaceholderText(/What is happening, and when it tends to show up/i);
    fireEvent.change(detailBox, { target: { value: "Mostly at night." } });

    // Add a free-text custom item via the input + Add button.
    const customInput = screen.getByPlaceholderText(/Add your own/i);
    fireEvent.change(customInput, { target: { value: "Something very specific" } });
    fireEvent.click(screen.getByRole("button", { name: /Add/i }));
    await screen.findByText("Something very specific");

    expect(await axe(container)).toHaveNoViolations();
  });
});
