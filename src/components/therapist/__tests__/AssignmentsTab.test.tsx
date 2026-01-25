import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AssignmentsTab } from "../AssignmentsTab";
import type { Assignment } from "../types";

describe("AssignmentsTab", () => {
  const mockOnCreateClick = vi.fn();

  const mockAssignments: Assignment[] = [
    {
      id: "a1", client_id: "c1", title: "Anxiety Module 1", status: "pending",
      assignment_type: "track", instructions: "Complete the first module",
      due_date: null, created_at: "2024-01-01",
      client: { nickname: "John Doe" },
    },
    {
      id: "a2", client_id: "c2", title: "Breathing Skill", status: "completed",
      assignment_type: "skill", instructions: null, due_date: null, created_at: "2024-01-01",
      client: { nickname: "Jane Smith" },
    },
  ];

  it("shows empty state when no assignments", () => {
    render(
      <AssignmentsTab
        assignments={[]}
        onCreateClick={mockOnCreateClick}
      />
    );
    expect(screen.getByText(/No assignments yet/i)).toBeInTheDocument();
  });

  it("renders assignment list", () => {
    render(
      <AssignmentsTab
        assignments={mockAssignments}
        onCreateClick={mockOnCreateClick}
      />
    );
    expect(screen.getByText("Anxiety Module 1")).toBeInTheDocument();
    expect(screen.getByText("Breathing Skill")).toBeInTheDocument();
  });

  it("shows client names for assignments", () => {
    render(
      <AssignmentsTab
        assignments={mockAssignments}
        onCreateClick={mockOnCreateClick}
      />
    );
    expect(screen.getByText(/John Doe/i)).toBeInTheDocument();
    expect(screen.getByText(/Jane Smith/i)).toBeInTheDocument();
  });

  it("displays assignment status badges", () => {
    render(
      <AssignmentsTab
        assignments={mockAssignments}
        onCreateClick={mockOnCreateClick}
      />
    );
    expect(screen.getByText(/pending/i)).toBeInTheDocument();
    expect(screen.getByText(/completed/i)).toBeInTheDocument();
  });

  it("calls onCreateClick when create button in empty state is clicked", () => {
    render(
      <AssignmentsTab
        assignments={[]}
        onCreateClick={mockOnCreateClick}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /Create Assignment/i }));
    expect(mockOnCreateClick).toHaveBeenCalled();
  });
});
