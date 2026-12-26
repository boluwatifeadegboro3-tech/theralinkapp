import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor, within } from "@/test/test-utils";

const user = vi.hoisted(() => ({ id: "admin-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }), toast: vi.fn() }));

const full = {
  id: "app1", user_id: "u1", status: "pending", submitted_at: "2026-01-02T00:00:00Z", reviewed_at: null, reviewed_by: null, rejection_reason: null,
  full_name: "Dr. One", professional_title: "Clinical Psychologist", license_type: "BACP", license_number: "390221", years_experience: 8,
  specialties: ["Anxiety"], bio: "I help people who feel anxious find steadier ground, at their own pace.", languages: ["English"],
  education: "MSc Psychology, 2015", additional_certifications: "EMDR", headshot_url: "https://example.com/a.jpg", government_id_url: "u1/id.pdf", attachment_urls: [],
};
const partial = { ...full, id: "app2", user_id: "u2", full_name: "Dr. Two", submitted_at: "2026-01-01T00:00:00Z", headshot_url: null, government_id_url: null };
const decided = { ...full, id: "app3", user_id: "u3", full_name: "Dr. Three", status: "rejected", rejection_reason: "Number not on the register", reviewed_at: "2026-01-03T00:00:00Z" };
const between = { between_session_model: "weekly", review_cadence: "weekly" };

let broken = "";
const rpc = vi.hoisted(() => vi.fn());
const tables: Record<string, unknown[]> = {
  therapist_applications: [full, partial, decided],
  profiles: ["u1", "u2", "u3"].map((id) => ({ id, email: `${id}@example.com`, nickname: null, ...between })),
  therapist_credentials: [],
  therapist_application_asks: [],
};
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const q: any = { then: (ok: any, no: any) => Promise.resolve(table === broken ? { data: null, error: { message: "no" } } : { data: tables[table] ?? [], error: null }).then(ok, no) };
      for (const m of ["select", "order", "in", "eq", "insert", "update"]) q[m] = () => q;
      return q;
    },
    rpc,
    storage: { from: () => ({ createSignedUrl: () => Promise.resolve({ data: { signedUrl: "https://example.com/id.pdf" }, error: null }) }) },
    functions: { invoke: vi.fn().mockResolvedValue({ data: null, error: null }) },
  },
}));

import { TherapistApplicationsTab } from "../TherapistApplicationsTab";

const show = (openId: string | null = null, view: "waiting" | "decided" = "waiting") => {
  const onOpen = vi.fn();
  const onChanged = vi.fn();
  return { ...render(<TherapistApplicationsTab view={view} onView={vi.fn()} openId={openId} onOpen={onOpen} onChanged={onChanged} />), onOpen, onChanged };
};

describe("Therapist applications", () => {
  beforeEach(() => { broken = ""; rpc.mockReset().mockResolvedValue({ error: null }); });

  it("lists those waiting, longest first, with what is missing, and no axe violations", async () => {
    const { container, onOpen } = show();
    const rows = await screen.findAllByRole("button", { name: /Dr\./ });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent(/Dr. Two.*Missing: 2/);
    expect(rows[1]).toHaveTextContent(/Dr. One.*Ready/);
    fireEvent.click(rows[0]);
    expect(onOpen).toHaveBeenCalledWith("app2");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("asks for everything missing and offers no approval until it is in", async () => {
    const { container } = show("app2");
    expect(await screen.findByText("Photo ID, Profile photo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ask for what is missing" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_ask_applicant", { _application_id: "app2", _items: ["photo_id", "photo"] }));
    expect(await screen.findByRole("button", { name: "Asked" })).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("does not say asked when asking failed", async () => {
    rpc.mockResolvedValue({ error: { message: "no" } });
    show("app2");
    fireEvent.click(await screen.findByRole("button", { name: "Ask for what is missing" }));
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("button", { name: "Ask for what is missing" })).toBeEnabled());
  });

  it("approves a complete application only after a reminder to check the register", async () => {
    const { onOpen, onChanged } = show("app1");
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(rpc).not.toHaveBeenCalled();
    expect(within(dialog).getByText("BACP 390221")).toBeInTheDocument();
    expect(await axe(dialog)).toHaveNoViolations();
    fireEvent.click(within(dialog).getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(onOpen).toHaveBeenCalledWith(null));
    expect(rpc).toHaveBeenCalledWith("admin_approve_therapist_application", { _application_id: "app1" });
    expect(onChanged).toHaveBeenCalled();
  });

  it("keeps decided ones apart, with the reason on their page", async () => {
    show("app3", "decided");
    expect(await screen.findByText("Number not on the register")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Turn down" })).not.toBeInTheDocument();
  });

  it.each(["therapist_applications", "profiles"])("says so when %s could not be read", async (table) => {
    broken = table;
    show();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Nobody is waiting.")).not.toBeInTheDocument();
  });
});
