import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { GuidedTracksCard } from "../GuidedTracksCard";
import type { TrackRecommendation } from "../TrackRecommendations";

// Mock i18n
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "tracks.title": "Guided Tracks",
        "tracks.recommended": "Recommended for you",
        "tracks.viewAll": "View All Tracks",
      };
      return translations[key] || key;
    },
  }),
}));

describe("GuidedTracksCard", () => {
  const mockRecommendations: TrackRecommendation[] = [
    { id: "1", name: "Managing Anxiety", reason: "Based on your goals" },
    { id: "2", name: "Better Sleep", reason: "Popular choice" },
  ];

  const mockTracks = [
    { id: "1", name: "Managing Anxiety" },
    { id: "2", name: "Better Sleep" },
  ];

  it("renders tracks card title", () => {
    render(
      <GuidedTracksCard 
        isPremium={true} 
        recommendations={mockRecommendations} 
        tracks={mockTracks}
        hasRiskFlag={false}
      />
    );
    expect(screen.getByText("Guided Tracks")).toBeInTheDocument();
  });

  it("displays recommendations when available for premium users", () => {
    render(
      <GuidedTracksCard 
        isPremium={true} 
        recommendations={mockRecommendations} 
        tracks={mockTracks}
        hasRiskFlag={false}
      />
    );
    expect(screen.getByText("Managing Anxiety")).toBeInTheDocument();
  });

  it("has link to tracks page for premium users", () => {
    render(
      <GuidedTracksCard 
        isPremium={true} 
        recommendations={mockRecommendations} 
        tracks={mockTracks}
        hasRiskFlag={false}
      />
    );
    const link = screen.getByRole("link", { name: /View All Tracks/i });
    expect(link).toHaveAttribute("href", "/tracks");
  });

  it("shows upgrade button for free users", () => {
    render(
      <GuidedTracksCard 
        isPremium={false} 
        recommendations={mockRecommendations} 
        tracks={mockTracks}
        hasRiskFlag={false}
      />
    );
    expect(screen.getByRole("button", { name: /Upgrade to Access/i })).toBeInTheDocument();
  });

  it("handles empty recommendations gracefully for premium users", () => {
    render(
      <GuidedTracksCard 
        isPremium={true} 
        recommendations={[]} 
        tracks={mockTracks}
        hasRiskFlag={false}
      />
    );
    expect(screen.getByText("Guided Tracks")).toBeInTheDocument();
    // Should show tracks from the tracks array instead
    expect(screen.getByText("Managing Anxiety")).toBeInTheDocument();
  });

  it("shows lock icon for free users", () => {
    const { container } = render(
      <GuidedTracksCard 
        isPremium={false} 
        recommendations={mockRecommendations} 
        tracks={mockTracks}
        hasRiskFlag={false}
      />
    );
    // Lock icon should be present
    const lockIcon = container.querySelector('.lucide-lock');
    expect(lockIcon).toBeInTheDocument();
  });
});
