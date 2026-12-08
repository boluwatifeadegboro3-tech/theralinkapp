import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const previewState = vi.hoisted(() => ({ attached: true }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: [
          {
            request_id: "req-1",
            status: "pending",
            created_at: new Date().toISOString(),
            expires_at: null,
            message: "Looking forward to working together.",
            display_name: "Jordan",
            pronouns: "they/them",
            support_goals: ["Anxiety", "self_worth", "unknown_support_goal"],
            custom_goals: [],
            onboarding_goals: [],
            session_format: "online",
            typical_availability: "Evenings",
            support_preference: "Weekly",
            intake_submitted_at: previewState.attached ? new Date().toISOString() : null,
            age_range: "25–34",
            country: "United Kingdom",
            intake_client_age: 29,
            intake_relevant_history: "A long history\nwith preserved line breaks.",
            intake_current_medications: null,
            intake_safety_considerations: "Discuss safety planning.",
            intake_goals_for_therapy: "Understand my needs.\nDevelop coping strategies.",
            intake_presenting_concerns: "Work stress",
          },
        ],
        error: null,
      }),
  },
}));

import { ClientRequestPreviewDialog } from "../ClientRequestPreviewDialog";

describe("ClientRequestPreviewDialog accessibility", () => {
  it("has no axe violations once the request preview has loaded", async () => {
    render(
      <ClientRequestPreviewDialog
        requestId="req-1"
        onOpenChange={vi.fn()}
        onAccept={vi.fn()}
        onDecline={vi.fn()}
      />,
    );
    expect((await screen.findAllByText("Jordan")).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /accept/i })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'About them' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Intake form' })).toBeVisible();
    expect(screen.getByText('Build self-worth and self-compassion')).toBeVisible();
    expect(screen.queryByText('self_worth')).not.toBeInTheDocument();
    expect(screen.getByText('Unknown Support Goal')).toBeVisible();
    expect(screen.getByText('Discuss safety planning.').parentElement).toHaveClass('border-warning');
    expect(screen.getByText('Not answered')).toBeVisible();
    expect(screen.getByText(/Develop coping strategies/)).toHaveClass('whitespace-pre-wrap');
    expect(screen.getByRole('button', { name: /accept/i })).toBeEnabled();
    const results = await axe(screen.getByRole('dialog'));
    expect(results).toHaveNoViolations();
  });
  it('explains why Accept is disabled when an intake is not attached', async () => {
    previewState.attached = false;
    try {
      render(<ClientRequestPreviewDialog requestId="req-1" onOpenChange={vi.fn()} onAccept={vi.fn()} onDecline={vi.fn()} />);
      const accept = await screen.findByRole('button', { name: /accept/i });
      expect(accept).toBeDisabled();
      expect(accept).toHaveAccessibleDescription('Accept is unavailable until an intake form is attached.');
      expect(screen.getByRole('button', { name: /decline/i })).toBeEnabled();
    } finally { previewState.attached = true; }
  });
});
