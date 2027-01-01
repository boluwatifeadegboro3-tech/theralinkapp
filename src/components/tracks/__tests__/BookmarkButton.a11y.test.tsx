import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Toolkit save/bookmark for ad-hoc exercises: BookmarkButton's toolType
// variant (bookmarking an exercise by its stable string id, not a
// modules.id uuid) gets exercised here; the moduleId variant is already
// covered indirectly via ModuleView.test.tsx.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

const insertMock = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
const deleteEqMock = vi.hoisted(() => vi.fn().mockReturnThis());
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: insertMock,
      delete: () => ({ eq: deleteEqMock, in: deleteEqMock }),
    }),
  },
}));

import { BookmarkButton } from "../BookmarkButton";

describe("BookmarkButton (toolType variant) accessibility", () => {
  it("has no axe violations as an icon button", async () => {
    const { container } = render(
      <BookmarkButton toolType="worry-tree" isBookmarked={false} onToggle={() => {}} />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations as a labeled button, bookmarked", async () => {
    const { container } = render(
      <BookmarkButton toolType="worry-tree" isBookmarked onToggle={() => {}} variant="button" />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("saves a bookmark by tool_type, not module_id", async () => {
    const onToggle = vi.fn();
    render(<BookmarkButton toolType="worry-tree" isBookmarked={false} onToggle={onToggle} variant="button" />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(onToggle).toHaveBeenCalledWith(true));
    expect(insertMock).toHaveBeenCalledWith({ user_id: "test-user", tool_type: "worry-tree" });
  });

  it("removes a bookmark by tool_type when already bookmarked", async () => {
    const onToggle = vi.fn();
    render(<BookmarkButton toolType="worry-tree" isBookmarked onToggle={onToggle} variant="button" />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(onToggle).toHaveBeenCalledWith(false));
    expect(deleteEqMock).toHaveBeenCalledWith("tool_type", ["worry-tree"]);
  });
});
