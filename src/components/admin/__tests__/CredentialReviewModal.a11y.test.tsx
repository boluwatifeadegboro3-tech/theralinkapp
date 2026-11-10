import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "admin-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));

import { CredentialReviewModal } from "../CredentialReviewModal";

const credential = {
  id: "cred-1",
  therapist_user_id: "t1",
  license_type: "LCSW",
  license_number: "ABC123",
  license_state: "CA",
  license_expiry: new Date().toISOString(),
  degree: "MSW",
  institution: "State University",
  graduation_year: 2015,
  insurance_provider: "Acme Insurance",
  additional_certifications: ["EMDR", "DBT"],
  document_urls: ["docs/license.pdf"],
  status: "pending" as const,
  submitted_at: new Date().toISOString(),
  reviewed_at: null,
  reviewed_by: null,
  rejection_reason: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  therapist: { nickname: "Dr. One", email: "one@example.com" },
};

describe("CredentialReviewModal accessibility", () => {
  it("has no axe violations with documents loaded and the rejection form open", async () => {
    const { baseElement } = render(
      <CredentialReviewModal
        credential={credential}
        onClose={vi.fn()}
        onApprove={vi.fn().mockResolvedValue({ success: true })}
        onReject={vi.fn().mockResolvedValue({ success: true })}
        onRefresh={vi.fn()}
        getSignedDocumentUrl={vi.fn().mockResolvedValue("https://example.com/signed/license.pdf")}
      />
    );

    await waitFor(() => expect(screen.getByText("license.pdf")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /^reject$/i }));
    await screen.findByLabelText(/reason for rejection/i);

    const dialog = screen.getByRole("dialog");
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
