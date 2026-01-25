import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@/test/test-utils";
import { DashboardGreeting } from "../DashboardGreeting";

// Mock i18n - must match the actual keys used in the component
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "greeting.morning": "Good morning",
        "greeting.afternoon": "Good afternoon",
        "greeting.evening": "Good evening",
        "status.checkedIn": "You've checked in today. Keep it up!",
        "status.notCheckedIn": "How are you feeling today?",
      };
      return translations[key] || key;
    },
  }),
}));

describe("DashboardGreeting", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("displays user nickname", () => {
    render(<DashboardGreeting nickname="Alex" todayCheckedIn={false} />);
    expect(screen.getByText(/Alex/)).toBeInTheDocument();
  });

  it("shows morning greeting before noon", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-15T09:00:00"));
    
    render(<DashboardGreeting nickname="Alex" todayCheckedIn={false} />);
    expect(screen.getByText(/Good morning/)).toBeInTheDocument();
  });

  it("shows afternoon greeting between noon and 5pm", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-15T14:00:00"));
    
    render(<DashboardGreeting nickname="Alex" todayCheckedIn={false} />);
    expect(screen.getByText(/Good afternoon/)).toBeInTheDocument();
  });

  it("shows evening greeting after 5pm", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-15T19:00:00"));
    
    render(<DashboardGreeting nickname="Alex" todayCheckedIn={false} />);
    expect(screen.getByText(/Good evening/)).toBeInTheDocument();
  });

  it("shows checked-in subtitle when user has checked in", () => {
    render(<DashboardGreeting nickname="Alex" todayCheckedIn={true} />);
    expect(screen.getByText("You've checked in today. Keep it up!")).toBeInTheDocument();
  });

  it("shows prompt subtitle when user has not checked in", () => {
    render(<DashboardGreeting nickname="Alex" todayCheckedIn={false} />);
    expect(screen.getByText("How are you feeling today?")).toBeInTheDocument();
  });

  it("handles null nickname gracefully", () => {
    render(<DashboardGreeting nickname={null} todayCheckedIn={false} />);
    // Should still render without crashing
    expect(screen.getByRole("heading")).toBeInTheDocument();
  });
});
