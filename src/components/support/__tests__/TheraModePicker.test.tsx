import { describe, it, expect, vi } from "vitest";
import { useState } from "react";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

import { TheraModePicker } from "../TheraModePicker";
import type { TheraMode } from "@/hooks/useSupportChat";

function Harness({ onChange }: { onChange: (m: TheraMode | null) => void }) {
  const [mode, setMode] = useState<TheraMode | null>(null);
  return <TheraModePicker value={mode} onChange={(m) => { setMode(m); onChange(m); }} />;
}

describe("TheraModePicker", () => {
  it("offers three ways to help, and picking one again clears it", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const listen = screen.getByRole("button", { name: /just listen/i });
    expect(screen.getByRole("button", { name: /help me sort it out/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /calm me down/i })).toBeInTheDocument();

    fireEvent.click(listen);
    expect(onChange).toHaveBeenLastCalledWith("listen");
    expect(listen).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(listen);
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(listen).toHaveAttribute("aria-pressed", "false");
  });

  it("has no axe violations with a mode selected", async () => {
    const { container } = render(<TheraModePicker value="calm" onChange={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('TheraModePicker explains itself', () => {
  it('says how it works, then confirms the choice', async () => {
    const { render, screen } = await import('@testing-library/react');
    const { TheraModePicker } = await import('../TheraModePicker');
    const { rerender } = render(<TheraModePicker value={null} onChange={() => {}} />);
    expect(screen.getByText(/You can also just start typing/)).toBeInTheDocument();
    rerender(<TheraModePicker value="listen" onChange={() => {}} />);
    expect(screen.getByText(/I'll just listen/)).toBeInTheDocument();
  });
});
