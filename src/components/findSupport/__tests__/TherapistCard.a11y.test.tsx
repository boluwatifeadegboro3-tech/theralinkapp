import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { TherapistCardShell } from "../TherapistCard";
import type { DiscoverableTherapist } from "../TherapistDiscoveryPanel";

const therapist: DiscoverableTherapist = {
  id: "t1",
  nickname: "Jordan",
  public_bio: "I help with anxiety and stress using CBT and mindfulness techniques.",
  public_region: "London",
  public_modality: "CBT",
  public_languages: ["English"],
  therapist_avatar_url: null,
  public_focus_areas: ["Anxiety", "Stress", "Burnout"],
  public_years_experience: 8,
  lgbtq_affirming: true,
  public_accepting_clients: true,
};

describe("TherapistCardShell accessibility", () => {
  it("has no axe violations with the LGBTQ+ badge, tags, bio and footer all showing", async () => {
    const { container } = render(
      <TherapistCardShell
        t={therapist}
        onOpen={vi.fn()}
        footer={<button type="button">Request session</button>}
      />,
    );
    expect(screen.getByText("Jordan")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /request session/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
