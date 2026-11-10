import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { TopicAgendaAccordion } from "../TopicAgendaAccordion";
import type { AgendaTemplate } from "../types";

const agenda: AgendaTemplate = {
  id: "a1",
  topic_category: "anxiety",
  phase: "core",
  moderator_prompts: [],
  red_flags_to_watch: [],
  agenda_title: "Managing Anxiety",
  objective: "Learn grounding techniques",
  agenda_steps: ["Check in", "Teach technique", "Practice", "Reflect"],
  guided_exercise: "5-4-3-2-1 grounding exercise",
};

describe("TopicAgendaAccordion accessibility", () => {
  it("has no axe violations expanded, including the guided-exercise branch", async () => {
    const { container } = render(<TopicAgendaAccordion agenda={agenda} />);
    fireEvent.click(screen.getByRole("button", { name: /managing anxiety/i }));
    expect(await screen.findByText("5-4-3-2-1 grounding exercise")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
