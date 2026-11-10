import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { CreateAssignmentDialog } from "../CreateAssignmentDialog";
import type { Client, Track, Skill } from "../types";

const clients: Client[] = [
  {
    id: "c1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
  },
];
const tracks: Track[] = [{ id: "t1", name: "Anxiety Basics", description: null }];
const skills: Skill[] = [{ id: "s1", name: "Grounding", category: "coping" }];

describe("CreateAssignmentDialog accessibility", () => {
  it("has no axe violations with a client selected and the track-type fields showing", async () => {
    const { container } = render(
      <CreateAssignmentDialog
        open
        onOpenChange={vi.fn()}
        activeClients={clients}
        tracks={tracks}
        skills={skills}
        onCreateAssignment={vi.fn()}
        isCreating={false}
      />,
    );
    fireEvent.click(screen.getByText("Jordan"));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
