import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { CircleCard } from "../CircleCard";

const mockCircle = {
  id: "circle-1",
  title: "Anxiety Support",
  topic: "anxiety",
  description: "A supportive group for anxiety",
  max_size: 10,
  day_of_week: 1,
  start_time: "18:00",
  schedule_text: "Mondays at 6 PM",
  circle_label: "A",
  timezone: "UTC",
  agenda_template_id: null,
};

describe("CircleCard accessibility", () => {
  it("has no axe violations with the report dialog open (member state, Select + Textarea showing)", async () => {
    const { container } = render(
      <CircleCard
        circle={mockCircle}
        memberStatus="active"
        memberCount={5}
        meetingLink="https://meet.example.com"
        hasRiskFlag={false}
        isTopicFull={false}
        loading={false}
        reportDialogOpen
        reportingCircle="circle-1"
        reportType=""
        reportNotes=""
        onJoin={vi.fn()}
        onLeave={vi.fn()}
        onReportDialogChange={vi.fn()}
        onReportTypeChange={vi.fn()}
        onReportNotesChange={vi.fn()}
        onSubmitReport={vi.fn()}
      />,
    );
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    const results = await axe(document.body);
    expect(results).toHaveNoViolations();
  });
});
