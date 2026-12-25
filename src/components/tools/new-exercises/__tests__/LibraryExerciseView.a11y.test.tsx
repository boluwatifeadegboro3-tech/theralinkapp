import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));

import { LibraryExerciseView } from "../LibraryExerciseView";
import { EXERCISE_GROUPS } from "@/config/exerciseLibrary";

describe("LibraryExerciseView", () => {
  it("shows a library exercise one question at a time, without axe violations", async () => {
    const { container } = render(<LibraryExerciseView id="grief-wave-plan" />);
    expect(screen.getByText("When a wave of grief comes")).toBeInTheDocument();
    expect(screen.getByText("What tends to bring a wave of grief?")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Write a few words…"), { target: { value: "Sunday evenings" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("How can you let yourself feel it when it comes?")).toBeInTheDocument();
    expect(screen.getByText(/Based on: Dual process model/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("every exercise has a title, steps and at least three questions, and ids are unique", () => {
    const ids = EXERCISE_GROUPS.flatMap((g) => g.exercises.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of EXERCISE_GROUPS) {
      expect(g.exercises.length).toBeGreaterThanOrEqual(2);
      for (const e of g.exercises) {
        expect(e.title.length).toBeGreaterThan(3);
        expect(e.howTo.length).toBeGreaterThanOrEqual(3);
        expect(e.fields.length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
