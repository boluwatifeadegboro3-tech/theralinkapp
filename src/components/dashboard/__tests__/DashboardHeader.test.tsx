import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { DashboardHeader } from "../DashboardHeader";

// Mock the child components
vi.mock("@/components/LanguageSelector", () => ({
  LanguageSelector: () => <div data-testid="language-selector">Language</div>,
}));

vi.mock("@/components/notifications", () => ({
  NotificationBell: () => <div data-testid="notification-bell">Bell</div>,
}));

vi.mock("../DashboardNav", () => ({
  DashboardNav: ({ hasOrganization }: { hasOrganization: boolean }) => (
    <nav data-testid="dashboard-nav" data-org={hasOrganization}>
      Nav
    </nav>
  ),
}));

describe("DashboardHeader", () => {
  const mockSignOut = vi.fn();

  it("renders the logo and brand name", () => {
    render(
      <DashboardHeader 
        userRole={null} 
        hasOrganization={false} 
        onSignOut={mockSignOut} 
      />
    );
    
    expect(screen.getByRole("banner").textContent).toContain("Theralink");
  });

  it("shows the admin console shortcut for admins", () => {
    render(
      <DashboardHeader 
        userRole="admin" 
        hasOrganization={true} 
        onSignOut={mockSignOut} 
      />
    );
    
    // Admins get a direct console shortcut in the header.
    expect(screen.getByRole("link", { name: /admin/i })).toHaveAttribute("href", "/admin");
  });

  it("renders notification bell", () => {
    render(
      <DashboardHeader 
        userRole={null} 
        hasOrganization={false} 
        onSignOut={mockSignOut} 
      />
    );
    
    expect(screen.getByTestId("notification-bell")).toBeInTheDocument();
  });

  it("does not have sticky positioning", () => {
    const { container } = render(
      <DashboardHeader 
        userRole={null} 
        hasOrganization={false} 
        onSignOut={mockSignOut} 
      />
    );
    
    const header = container.querySelector("header");
    expect(header).not.toHaveClass("sticky");
    expect(header).not.toHaveClass("top-0");
  });
});
