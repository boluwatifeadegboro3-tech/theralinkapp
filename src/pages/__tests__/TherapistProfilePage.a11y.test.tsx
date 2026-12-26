import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "client-1" }));
const listing = vi.hoisted(() => ({ listed: true, publicRow: true }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useParams: () => ({ id: "t1" }) };
});
vi.mock("@/components/client/RequestConnectionDialog", () => ({
  RequestConnectionDialog: () => null,
}));
vi.mock("@/components/marketplace/TherapistReviews", () => ({
  TherapistReviews: () => <div data-testid="reviews" />,
}));

const therapist = {
  id: "t1",
  nickname: "Jordan",
  public_display_name: "Jordan Lee",
  public_bio: "I help with anxiety and stress using CBT.",
  public_region: "London",
  public_modality: "CBT",
  public_languages: ["English"],
  therapist_avatar_url: null,
  public_photo_url: null,
  public_focus_areas: ["Anxiety", "Stress"],
  public_accepting_clients: false,
  public_years_experience: 6,
  lgbtq_affirming: true,
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (fn: string) => {
      if (fn === "get_discoverable_therapists") return Promise.resolve({ data: listing.listed ? [therapist] : [], error: null });
      if (fn === "get_connected_therapist_display") return { maybeSingle: () => Promise.resolve({ data: { display_name: "Amara Okafor", avatar_url: null, bio: "Grief and big life changes.", modality: "Person-centred" }, error: null }) };
      return Promise.resolve({ data: null, error: null });
    },
    from: (table: string) => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: () => Promise.resolve({
          data: table === "therapist_profiles_public" && !listing.listed && listing.publicRow
            ? { id: "t1", nickname: "Amara", therapist_bio: "I work with grief and change.", therapist_specialties: ["Grief"], therapist_modalities: ["Person-centred"] }
            : table === "profiles" ? { id: "t1", nickname: "Own Name", therapist_bio: "My own words.", public_accepting_clients: true } : null,
          error: null,
        }),
        insert: () => Promise.resolve({ data: null, error: null }),
      };
      return chain;
    },
  },
}));

import TherapistProfilePage from "../TherapistProfilePage";

// DesktopShell renders both its own and the mobile nav at once in jsdom (no
// real media query to hide either), which trips an unrelated landmark
// uniqueness violation in the shared shell -- scope to this page's own
// <main>, same as Library.a11y.test.tsx.
const mainOf = (container: HTMLElement) => container.querySelector("main")!;

describe("TherapistProfilePage accessibility", () => {
  it("has no axe violations once loaded, on the not-accepting-clients / join-waitlist branch", async () => {
    const { container } = render(<TherapistProfilePage />, { initialEntries: ["/therapists/t1"] });
    await waitFor(() => expect(screen.getByText("Jordan Lee")).toBeInTheDocument());
    expect((await screen.findAllByRole("button", { name: /notify me when they reopen/i })).length).toBeGreaterThan(0);

    screen.getAllByRole("button", { expanded: false }).filter((b) => mainOf(container).contains(b)).forEach((b) => fireEvent.click(b));
    expect(await screen.findByText("Anxiety, Stress")).toBeInTheDocument();
    const results = await axe(mainOf(container));
    expect(results).toHaveNoViolations();
  });

  it("shows only the parts a therapist has filled in, and never a stray 0", async () => {
    listing.listed = false;
    const { container } = render(<TherapistProfilePage />, { initialEntries: ["/therapists/t1"] });
    await screen.findAllByText("Amara Okafor");
    expect(screen.queryByText("Training and registration")).not.toBeInTheDocument();
    expect(mainOf(container).textContent).not.toMatch(/(^|\D)0(\D|$)/);
    listing.listed = true;
  });

  it("lets a therapist who is not listed see their own profile, without a request button", async () => {
    listing.listed = false;
    mockUser.id = "t1";
    render(<TherapistProfilePage />, { initialEntries: ["/therapists/t1"] });
    expect(await screen.findByText("This is how clients see you.")).toBeInTheDocument();
    expect(screen.getByText("My own words.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ask to connect" })).not.toBeInTheDocument();
    mockUser.id = "client-1";
    listing.listed = true;
  });

  it("still opens the profile of a connected therapist who is not in the directory", async () => {
    listing.listed = false;
    render(<TherapistProfilePage />, { initialEntries: ["/therapists/t1"] });
    expect((await screen.findAllByText("Amara Okafor")).length).toBeGreaterThan(0);
    expect(screen.queryByText(/therapist not found/i)).not.toBeInTheDocument();
    listing.listed = true;
  });

  it("opens a connected therapist even when the public profile view hides them", async () => {
    listing.listed = false;
    listing.publicRow = false;
    render(<TherapistProfilePage />, { initialEntries: ["/therapists/t1"] });
    expect((await screen.findAllByText("Amara Okafor")).length).toBeGreaterThan(0);
    expect(screen.queryByText(/therapist not found/i)).not.toBeInTheDocument();
    listing.listed = true;
    listing.publicRow = true;
  });
});
