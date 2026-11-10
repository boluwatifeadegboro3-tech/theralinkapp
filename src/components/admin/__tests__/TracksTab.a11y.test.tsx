import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { TracksTab } from "../TracksTab";

describe("TracksTab accessibility", () => {
  it("has no axe violations with an assigned moderator badge and the select dropdown present", async () => {
    const profiles = [
      { id: "m1", email: "mod1@example.com", nickname: "Mod One", strikes_count: 0, created_at: new Date().toISOString() },
      { id: "m2", email: "mod2@example.com", nickname: "Mod Two", strikes_count: 0, created_at: new Date().toISOString() },
    ];
    const tracks = [{ id: "t1", name: "Anxiety Track", description: "For anxiety" }];
    const trackAssignments = [{ id: "ta1", track_id: "t1", moderator_user_id: "m1" }];

    const { container } = render(
      <TracksTab
        tracks={tracks}
        trackAssignments={trackAssignments}
        moderators={profiles}
        profiles={profiles}
        getTrackAssignments={(trackId) => trackAssignments.filter((a) => a.track_id === trackId)}
        onAssignTrackModerator={vi.fn()}
        onRemoveTrackAssignment={vi.fn()}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
