import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "therapist-1" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          single: () =>
            Promise.resolve({
              data: {
                discoverable: true,
                discoverable_status: "approved",
                public_display_name: "Dr. One",
                public_modality: "CBT",
                public_region: "London",
                public_bio: "I help people thrive.",
                public_photo_url: "https://example.com/photo.jpg",
                public_languages: ["English"],
                accreditation_body: "BACP",
                accreditation_number: "12345",
                discoverable_show_accreditation: true,
                public_focus_areas: ["Anxiety"],
                public_session_format: "online",
                public_accepting_clients: true,
                nickname: "Dr. One",
              },
              error: null,
            }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  },
}));

import { DiscoverabilitySection } from "../DiscoverabilitySection";

describe("DiscoverabilitySection accessibility", () => {
  it("has no axe violations fully listed and live, with the full public-profile form and delete button showing", async () => {
    const { container } = render(<DiscoverabilitySection />);

    await waitFor(() => expect(screen.getByDisplayValue("Dr. One")).toBeInTheDocument());
    await waitFor(() => expect(screen.getAllByText("Live").length).toBeGreaterThan(0));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
