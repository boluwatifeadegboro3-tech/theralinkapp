import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "admin-1" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const application = {
  id: "app1",
  user_id: "u1",
  status: "pending" as const,
  submitted_at: new Date().toISOString(),
  reviewed_at: null,
  reviewed_by: null,
  rejection_reason: null,
  full_name: "Dr. One",
  professional_title: "Clinical Psychologist",
  phone: "+1 555 0100",
  website: "https://example.com",
  license_type: "LCSW",
  license_number: "ABC123",
  license_state: "CA",
  license_expiry: new Date().toISOString(),
  years_experience: 8,
  degree: "MSW",
  institution: "State University",
  graduation_year: 2015,
  specialties: ["Anxiety", "Depression"],
  bio: "Experienced therapist helping clients thrive.",
  hourly_rate: 80,
  currency: "USD",
  headshot_url: null,
  government_id_url: null,
  attachment_urls: [],
};
const profile = { id: "u1", email: "u1@example.com", nickname: "Dr. One" };
const credential = { therapist_user_id: "u1", status: "pending", reviewed_at: null, submitted_at: new Date().toISOString(), document_urls: [], additional_certifications: [], insurance_provider: null };

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "audit_logs") return { insert: () => Promise.resolve({ data: null, error: null }) };
      if (table === "therapist_applications") {
        return { select: () => ({ order: () => Promise.resolve({ data: [application], error: null }) }) };
      }
      if (table === "profiles") {
        return { select: () => ({ in: () => Promise.resolve({ data: [profile], error: null }) }) };
      }
      if (table === "therapist_credentials") {
        return { select: () => ({ in: () => Promise.resolve({ data: [credential], error: null }) }) };
      }
      return { select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) };
    },
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    functions: { invoke: vi.fn().mockResolvedValue({ data: null, error: null }) },
  },
}));

import { TherapistApplicationsTab } from "../TherapistApplicationsTab";

describe("TherapistApplicationsTab accessibility", () => {
  it("has no axe violations with a pending application expanded (details open by default) and the reject dialog open", async () => {
    const { container } = render(<TherapistApplicationsTab />);

    // Pending applications' details are open by default; wait for a
    // field from the expanded section to confirm the real branch rendered.
    await waitFor(() => expect(screen.getByText("Clinical Psychologist")).toBeInTheDocument());

    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: /^reject$/i }));
    const dialog = await screen.findByRole("dialog");
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
