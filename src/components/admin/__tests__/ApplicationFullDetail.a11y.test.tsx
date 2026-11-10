import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    storage: {
      from: () => ({
        createSignedUrl: (path: string) => Promise.resolve({ data: { signedUrl: `https://example.com/${path}` }, error: null }),
      }),
    },
  },
}));

import { ApplicationFullDetail } from "../ApplicationFullDetail";

describe("ApplicationFullDetail accessibility", () => {
  it("has no axe violations with every section populated (registration, work, fees, availability, identity, credentials)", async () => {
    const extras = {
      licensing_body: "BACP",
      license_number: "123456",
      years_licensed: 8,
      accreditation_body: "BACP",
      accreditation_number: "999",
      public_qualifications: ["MSc Counselling"],
      therapist_modalities: ["CBT", "DBT"],
      therapist_how_i_work: "I work collaboratively.",
      therapist_fees_note: "Sliding scale available.",
      public_fee_amount: 80,
      public_fee_currency: "GBP",
      public_sliding_scale: true,
      public_availability: "Weekday evenings",
      availability_summary: null,
      typical_availability: null,
      evening_weekend_availability: true,
      public_session_format: "video",
      public_languages: ["English", "French"],
      therapist_bio: "Experienced therapist.",
      public_bio: "Experienced therapist.",
    };
    const credential = {
      status: "approved",
      reviewed_at: new Date().toISOString(),
      submitted_at: new Date().toISOString(),
      document_urls: ["docs/license.pdf"],
      additional_certifications: ["EMDR"],
      insurance_provider: "Acme",
    };

    const { container } = render(
      <ApplicationFullDetail
        extras={extras}
        credential={credential}
        headshotUrl="https://example.com/headshot.jpg"
        governmentIdUrl="ids/passport.pdf"
        attachmentUrls={["attachments/cv.pdf"]}
      />
    );

    await waitFor(() => expect(screen.getAllByText("license.pdf").length).toBeGreaterThan(0));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
