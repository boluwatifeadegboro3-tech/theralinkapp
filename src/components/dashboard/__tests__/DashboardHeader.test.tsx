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
