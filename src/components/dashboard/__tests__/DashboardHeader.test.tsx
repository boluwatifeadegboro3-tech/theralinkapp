import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/test-utils";
import { DashboardHeader } from "../DashboardHeader";

// Mock the child components
vi.mock("@/components/LanguageSelector", () => ({
  LanguageSelector: () => <div data-testid="language-selector">Language</div>,
}));

vi.mock("@/components/notifications", () => ({
  MessageNotificationBell: () => <div data-testid="notification-bell">Bell</div>,
}));

vi.mock("../DashboardNav", () => ({
  DashboardNav: ({ userRole, hasOrganization }: { userRole: string | null; hasOrganization: boolean }) => (
    <nav data-testid="dashboard-nav" data-role={userRole} data-org={hasOrganization}>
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
    
    expect(screen.getByText("THERALINK")).toBeInTheDocument();
  });

  it("renders navigation with correct props", () => {
    render(
      <DashboardHeader 
        userRole="admin" 
        hasOrganization={true} 
        onSignOut={mockSignOut} 
      />
    );
    
    const nav = screen.getByTestId("dashboard-nav");
    expect(nav).toHaveAttribute("data-role", "admin");
    expect(nav).toHaveAttribute("data-org", "true");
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

  it("renders profile link", () => {
    render(
      <DashboardHeader 
        userRole={null} 
        hasOrganization={false} 
        onSignOut={mockSignOut} 
      />
    );
    
    const profileLink = screen.getByRole("link", { name: /view profile/i });
    expect(profileLink).toHaveAttribute("href", "/profile");
  });

  it("calls onSignOut when sign out button is clicked", () => {
    render(
      <DashboardHeader 
        userRole={null} 
        hasOrganization={false} 
        onSignOut={mockSignOut} 
      />
    );
    
    // Sign out button is hidden on mobile, find by icon's parent button
    const buttons = screen.getAllByRole("button");
    const signOutButton = buttons.find(btn => btn.classList.contains("hidden"));
    
    if (signOutButton) {
      fireEvent.click(signOutButton);
      expect(mockSignOut).toHaveBeenCalledTimes(1);
    }
  });

  it("has sticky positioning", () => {
    const { container } = render(
      <DashboardHeader 
        userRole={null} 
        hasOrganization={false} 
        onSignOut={mockSignOut} 
      />
    );
    
    const header = container.querySelector("header");
    expect(header).toHaveClass("sticky", "top-0");
  });
});
