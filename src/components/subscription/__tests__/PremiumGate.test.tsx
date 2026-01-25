import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/test/test-utils";

// Mock useSubscription hook
const mockUseSubscription = vi.fn();
vi.mock("@/hooks/useSubscription", () => ({
  useSubscription: () => mockUseSubscription(),
}));

import { PremiumGate } from "../PremiumGate";

describe("PremiumGate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe("Premium User", () => {
    beforeEach(() => {
      mockUseSubscription.mockReturnValue({
        isPremium: true,
        loading: false,
        isOnTrial: false,
      });
    });

    it("renders children when user is premium", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("Premium Content")).toBeInTheDocument();
    });

    it("renders children for all feature types when premium", () => {
      const features = ["tracks", "circles", "ai_insights", "reports"] as const;
      
      features.forEach((feature) => {
        const { unmount } = render(
          <PremiumGate feature={feature}>
            <div data-testid={`${feature}-content`}>Content</div>
          </PremiumGate>
        );
        
        expect(screen.getByTestId(`${feature}-content`)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe("Trial User", () => {
    beforeEach(() => {
      mockUseSubscription.mockReturnValue({
        isPremium: true, // On trial counts as premium
        loading: false,
        isOnTrial: true,
      });
    });

    it("renders children when user is on trial", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Trial Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("Trial Content")).toBeInTheDocument();
    });
  });

  describe("Free User", () => {
    beforeEach(() => {
      mockUseSubscription.mockReturnValue({
        isPremium: false,
        loading: false,
        isOnTrial: false,
      });
    });

    it("shows gate for tracks feature", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.queryByText("Premium Content")).not.toBeInTheDocument();
      expect(screen.getByText("Guided Tracks are a Premium Feature")).toBeInTheDocument();
    });

    it("shows gate for circles feature", () => {
      render(
        <PremiumGate feature="circles">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("Peer Circles are a Premium Feature")).toBeInTheDocument();
    });

    it("shows gate for ai_insights feature", () => {
      render(
        <PremiumGate feature="ai_insights">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("AI Insights are a Premium Feature")).toBeInTheDocument();
    });

    it("shows gate for reports feature", () => {
      render(
        <PremiumGate feature="reports">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("Progress Reports are a Premium Feature")).toBeInTheDocument();
    });

    it("shows feature benefits", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("6+ structured learning tracks")).toBeInTheDocument();
      expect(screen.getByText("Expert-designed modules")).toBeInTheDocument();
    });

    it("shows compact version when compact prop is true", () => {
      render(
        <PremiumGate feature="tracks" compact>
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("Guided Tracks are a Premium Feature")).toBeInTheDocument();
      // Compact version should not show benefit list
      expect(screen.queryByText("6+ structured learning tracks")).not.toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    beforeEach(() => {
      mockUseSubscription.mockReturnValue({
        isPremium: false,
        loading: true,
        isOnTrial: false,
      });
    });

    it("renders children while loading to avoid flash", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Loading Content</div>
        </PremiumGate>
      );

      // Should show children while loading to prevent flash
      expect(screen.getByText("Loading Content")).toBeInTheDocument();
    });
  });

  describe("Expired Trial", () => {
    beforeEach(() => {
      localStorage.setItem("theralink_had_trial", "true");
      mockUseSubscription.mockReturnValue({
        isPremium: false,
        loading: false,
        isOnTrial: false,
      });
    });

    it("shows expired trial message when user had trial", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(screen.getByText("Your Free Trial Has Ended")).toBeInTheDocument();
    });

    it("shows different description for expired trial", () => {
      render(
        <PremiumGate feature="tracks">
          <div>Premium Content</div>
        </PremiumGate>
      );

      expect(
        screen.getByText(/Subscribe to continue using this feature/)
      ).toBeInTheDocument();
    });
  });
});
