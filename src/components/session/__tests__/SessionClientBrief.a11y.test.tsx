import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

const data = vi.hoisted(() => ({
  intake: {
    presenting_concerns: "Panic on the commute",
    relevant_history: "Six sessions of CBT in 2023",
    current_medications: null,
    safety_considerations: null,
    goals_for_therapy: "Travel to work calmly",
    updated_at: "2026-11-10T09:00:00Z",
  },
  rpc: {
    get_client_profile_for_therapist: [{ support_goals: ["sleep_better"], coping_patterns: ["avoidance"], life_experiences: ["burnt_out"] }],
    get_client_checkins_for_therapist: [
      { id: "c1", mood_int: 3, stress_int: 8, sleep_quality_int: 2, energy_level_int: 2, feeling_tags: ["anxious"], reflection_text: "Hard morning", created_at: "2026-11-14T08:00:00Z" },
    ],
    get_client_assessments_for_therapist: [{ id: "a1", assessment_type: "gad7", total_score: 12, severity: "moderate", created_at: "2026-11-01T08:00:00Z" }],
    get_client_tool_usage_for_therapist: [{ tool_type: "box_breathing", usage_count: 4, last_used: "2026-11-13T08:00:00Z" }],
    get_client_risk_flags_for_therapist: [],
  } as Record<string, unknown>,
  assignments: [{ id: "s1", title: "Racing heart", status: "completed", completed_at: "2026-11-12T08:00:00Z", client_notes: "Helped a bit" }],
}));

vi.mock("@/integrations/supabase/client", () => {
  const builder = (table: string) => {
    const result = table === "client_intake_forms" ? { data: data.intake, error: null } : { data: data.assignments, error: null };
    const b: any = {};
    for (const m of ["select", "eq", "order", "limit", "insert"]) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve(result);
    b.then = (res: any, rej: any) => Promise.resolve(result).then(res, rej);
    return b;
  };
  return {
    supabase: {
      from: builder,
      rpc: (name: string) => Promise.resolve({ data: data.rpc[name] ?? [], error: null }),
    },
  };
});

import { SessionClientBrief } from "../SessionClientBrief";

describe("SessionClientBrief", () => {
  it("shows intake history and recent activity with no axe violations", async () => {
    const { container } = render(<SessionClientBrief clientUserId="client-1" clientName="Sam" />);
    expect(await screen.findByText("Six sessions of CBT in 2023")).toBeInTheDocument();
    expect(screen.getByText("Racing heart")).toBeInTheDocument();
    // Therapists see the client's words, never mood/stress/sleep/energy ratings.
    expect(await screen.findByText(/Hard morning/)).toBeInTheDocument();
    expect(screen.queryByText(/^(Mood|Stress) \d/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\d\/5$/)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
