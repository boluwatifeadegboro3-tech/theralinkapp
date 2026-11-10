import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () => ({
              limit: () =>
                Promise.resolve({
                  data: [
                    {
                      id: "n1",
                      session_date: new Date().toISOString(),
                      session_type: "follow-up",
                      note_content: "Discussed coping strategies.",
                      key_themes: ["anxiety", "sleep"],
                      action_items: ["Practice breathing exercise"],
                      next_session_focus: "Review progress",
                      created_at: new Date().toISOString(),
                    },
                  ],
                  error: null,
                }),
            }),
          }),
        }),
      }),
      delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { SessionNotesHistory } from "../SessionNotesHistory";

describe("SessionNotesHistory accessibility", () => {
  it("has no axe violations with a note expanded and the delete confirmation open", async () => {
    const { container } = render(
      <SessionNotesHistory therapistId="t1" clientId="c1" />,
    );
    const trigger = await screen.findByText(/discussed coping strategies|anxiety/i).catch(() => null);
    fireEvent.click((await screen.findAllByText(/anxiety/i))[0]);
    expect(await screen.findByText("Discussed coping strategies.")).toBeInTheDocument();

    fireEvent.click(screen.getAllByText(/delete note/i)[0]);
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
