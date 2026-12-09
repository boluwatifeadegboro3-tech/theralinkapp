import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { PhotoHeader } from "../PhotoHeader";

describe("PhotoHeader", () => {
  it("shows the title, subtitle, back button and extra controls with no a11y violations", async () => {
    const { container } = render(
      <main>
        <PhotoHeader image="/x.webp" title="Your memory" subtitle="What Theralink remembers about you." back={{ label: "Back" }}>
          <button type="button">Week</button>
        </PhotoHeader>
      </main>,
      { initialEntries: ["/memory"] },
    );
    expect(screen.getByRole("heading", { level: 1, name: "Your memory" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Week" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
