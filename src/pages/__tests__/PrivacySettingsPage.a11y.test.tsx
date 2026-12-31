import { describe, it, expect, vi, beforeEach } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const { rpc, maybeSingle } = vi.hoisted(() => ({ rpc: vi.fn(), maybeSingle: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
  },
}));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));

import PrivacySettingsPage from "../PrivacySettingsPage";

describe("PrivacySettingsPage", () => {
  beforeEach(() => {
    rpc.mockReset().mockResolvedValue({ data: {}, error: null });
    maybeSingle.mockReset();
  });

  it("shows everything on when the database does not ask first yet, with no axe violations", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    const { container } = render(<PrivacySettingsPage />);
    const checkIns = await screen.findByRole("switch", { name: /Check-ins/ });
    expect(checkIns).toBeChecked();
    expect(screen.getByRole("switch", { name: /Writing and practices/ })).toBeChecked();
    expect(screen.getByRole("switch", { name: /Saved moments/ })).toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows everything off to someone who has not chosen yet", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    rpc.mockImplementation(async (name: string) => (name === "get_my_sharing_choice" ? { data: { decided: false, connected: true, has_saved: false }, error: null } : { data: {}, error: null }));
    render(<PrivacySettingsPage />);
    expect(await screen.findByRole("switch", { name: /Check-ins/ })).not.toBeChecked();
    expect(screen.getByRole("switch", { name: /Saved moments/ })).not.toBeChecked();
  });

  it.each([[true, false], [false, true]])("says there is no therapist yet only when that is known (connected: %s)", async (connected, said) => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    rpc.mockResolvedValue({ data: { decided: true, connected, has_saved: false }, error: null });
    render(<PrivacySettingsPage />);
    await screen.findByRole("switch", { name: /Check-ins/ });
    expect(!!screen.queryByText(/You have no therapist here yet/)).toBe(said);
  });

  it("does not claim there is no therapist when that could not be read", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    rpc.mockResolvedValue({ data: null, error: { message: "x" } });
    render(<PrivacySettingsPage />);
    await screen.findByRole("switch", { name: /Check-ins/ });
    expect(screen.queryByText(/You have no therapist here yet/)).toBeNull();
  });

  it("turns a type off through the database and keeps saved choices", async () => {
    maybeSingle.mockResolvedValue({ data: { share_check_ins: true, share_practices: false, share_moments: true }, error: null });
    render(<PrivacySettingsPage />);
    expect(await screen.findByRole("switch", { name: /Writing and practices/ })).not.toBeChecked();
    fireEvent.click(screen.getByRole("switch", { name: /Check-ins/ }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("set_client_privacy", { p_kind: "check_ins", p_share: false }));
    expect(screen.getByRole("switch", { name: /Check-ins/ })).not.toBeChecked();
  });

  it("puts the switch back when saving fails", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    rpc.mockResolvedValue({ data: null, error: { message: "x" } });
    render(<PrivacySettingsPage />);
    fireEvent.click(await screen.findByRole("switch", { name: /Saved moments/ }));
    await waitFor(() => expect(screen.getByRole("switch", { name: /Saved moments/ })).toBeChecked());
  });
});
