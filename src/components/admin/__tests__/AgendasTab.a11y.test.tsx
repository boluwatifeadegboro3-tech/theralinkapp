import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { AgendasTab } from "../AgendasTab";

describe("AgendasTab accessibility", () => {
  it("has no axe violations with real agenda templates rendered", async () => {
    const { container } = render(
      <AgendasTab
        agendaTemplates={[
          { id: "a1", agenda_title: "Opening check-in", objective: "Build rapport", phase: "phase_1", topic_category: "Rapport" },
          { id: "a2", agenda_title: "Values exploration", objective: "Identify values", phase: "phase_2", topic_category: "Values" },
        ]}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
