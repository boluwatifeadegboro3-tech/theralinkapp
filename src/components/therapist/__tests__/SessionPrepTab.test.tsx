import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SessionPrepTab } from "../SessionPrepTab";
import type { Client } from "../types";

describe("SessionPrepTab", () => {
  const mockOnClientSelect = vi.fn();
  const mockOnGenerate = vi.fn();

  const mockClients: Client[] = [
    { id: "1", client_user_id: "u1", status: "active", therapistClientId: "tc1", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "John Doe" } },
    { id: "2", client_user_id: "u2", status: "active", therapistClientId: "tc2", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "Jane Smith" } },
  ];

  it("shows select placeholder when no clients", () => {
    render(
      <SessionPrepTab
        activeClients={[]}
        selectedClientId={null}
        onClientSelect={mockOnClientSelect}
        onGenerate={mockOnGenerate}
        sessionPrep={null}
        isLoading={false}
      />
    );
    expect(screen.getAllByText(/Select a client/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Generate/i })).toBeDisabled();
  });

  it("renders client selector when clients available", () => {
    render(
      <SessionPrepTab
        activeClients={mockClients}
        selectedClientId={null}
        onClientSelect={mockOnClientSelect}
        onGenerate={mockOnGenerate}
        sessionPrep={null}
        isLoading={false}
      />
    );
    expect(screen.getAllByText(/Select a client/i).length).toBeGreaterThan(0);
  });

  it("shows generate button when client is selected", () => {
    render(
      <SessionPrepTab
        activeClients={mockClients}
        selectedClientId="u1"
        onClientSelect={mockOnClientSelect}
        onGenerate={mockOnGenerate}
        sessionPrep={null}
        isLoading={false}
      />
    );
    expect(screen.getByRole("button", { name: /Generate/i })).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(
      <SessionPrepTab
        activeClients={mockClients}
        selectedClientId="u1"
        onClientSelect={mockOnClientSelect}
        onGenerate={mockOnGenerate}
        sessionPrep={null}
        isLoading={true}
      />
    );
    expect(screen.getByText(/Generating/i)).toBeInTheDocument();
  });

  it("displays session prep result", () => {
    render(
      <SessionPrepTab
        activeClients={mockClients}
        selectedClientId="u1"
        onClientSelect={mockOnClientSelect}
        onGenerate={mockOnGenerate}
        sessionPrep="This is the AI-generated pre-session digest summary."
        isLoading={false}
      />
    );
    expect(screen.getByText(/AI-generated pre-session digest/i)).toBeInTheDocument();
  });

  it("calls onGenerate when generate button clicked", () => {
    render(
      <SessionPrepTab
        activeClients={mockClients}
        selectedClientId="u1"
        onClientSelect={mockOnClientSelect}
        onGenerate={mockOnGenerate}
        sessionPrep={null}
        isLoading={false}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /Generate/i }));
    expect(mockOnGenerate).toHaveBeenCalled();
  });
});
