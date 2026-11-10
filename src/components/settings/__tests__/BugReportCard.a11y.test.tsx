import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: () => Promise.resolve({ data: { user: null }, error: null }) },
    from: () => ({ insert: () => Promise.resolve({ error: null }) }),
  },
}));

import { BugReportCard } from "../BugReportCard";

describe("BugReportCard accessibility", () => {
  it("has no axe violations with a field validation error showing (role=alert branch)", async () => {
    const { container } = render(<BugReportCard />);

    fireEvent.click(screen.getByRole("button", { name: /send report/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
