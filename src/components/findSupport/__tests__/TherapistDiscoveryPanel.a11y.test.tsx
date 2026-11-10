import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { TherapistDiscoveryPanel, type DiscoverableTherapist } from "../TherapistDiscoveryPanel";

const therapists: DiscoverableTherapist[] = [
  {
    id: "t1",
    nickname: "Jordan",
    public_bio: "I help with anxiety and stress.",
    public_region: "London",
    public_modality: "CBT",
    public_languages: ["English"],
    therapist_avatar_url: null,
    public_focus_areas: ["Anxiety"],
    public_accepting_clients: true,
  },
];

describe("TherapistDiscoveryPanel accessibility", () => {
  it("has no axe violations with 'More filters' open and results rendered", async () => {
    const { container } = render(
      <TherapistDiscoveryPanel
        therapists={therapists}
        loading={false}
        renderCard={(t) => <div key={t.id}>{t.nickname}</div>}
        ink="#000"
        inkSoft="#333"
        forestDeep="#114"
        sage="#9c9"
        cream="#fff"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /more filters/i }));
    expect(screen.getByText(/what they help with/i)).toBeInTheDocument();
    expect(screen.getByText("Jordan")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
