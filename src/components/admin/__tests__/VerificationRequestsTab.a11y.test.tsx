import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const credential = {
  id: "cred-1",
  therapist_user_id: "t1",
  license_type: "LCSW",
  license_number: "ABC123",
  license_state: "CA",
  license_expiry: null,
  degree: "MSW",
  institution: "State University",
  graduation_year: 2015,
  insurance_provider: null,
  additional_certifications: [],
  document_urls: [],
  status: "pending" as const,
  submitted_at: new Date().toISOString(),
  reviewed_at: null,
  reviewed_by: null,
  rejection_reason: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  therapist: { nickname: "Dr. One", email: "one@example.com" },
};

const mockUser = vi.hoisted(() => ({ id: "admin-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));

vi.mock("@/hooks/useTherapistCredentials", () => ({
  useAdminCredentials: () => ({
    credentials: [credential],
    loading: false,
    failed: false,
    approveCredential: vi.fn(),
    rejectCredential: vi.fn(),
    refreshCredentials: vi.fn(),
    getSignedDocumentUrl: vi.fn(),
  }),
}));

import { VerificationRequestsTab } from "../VerificationRequestsTab";

describe("VerificationRequestsTab accessibility", () => {
  it("has no axe violations with the credential review modal open", async () => {
    const { container } = render(<VerificationRequestsTab />);

    fireEvent.click(screen.getByRole("button", { name: /Dr\. One/ }));
    const dialog = await screen.findByRole("dialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
