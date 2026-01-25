import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { TherapistHeader } from "../TherapistHeader";

describe("TherapistHeader", () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
  };

  it("renders the THERALINK brand", () => {
    renderWithRouter(<TherapistHeader />);
    expect(screen.getByText("THERALINK")).toBeInTheDocument();
  });

  it("shows Therapist Portal badge", () => {
    renderWithRouter(<TherapistHeader />);
    expect(screen.getByText("Therapist Portal")).toBeInTheDocument();
  });

  it("has a link back to dashboard", () => {
    renderWithRouter(<TherapistHeader />);
    const backButton = screen.getByRole("link", { name: /dashboard/i });
    expect(backButton).toHaveAttribute("href", "/dashboard");
  });
});
