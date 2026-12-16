import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { runBackOverride, useBackOverride } from '@/lib/backOverride';

function Screen({ onBack }: { onBack: (() => void) | null }) { useBackOverride(onBack); return null; }

describe('back override', () => {
  it('runs the open sub-screen step, and nothing once it closes', () => {
    const step = vi.fn();
    const { rerender, unmount } = render(<Screen onBack={step} />);
    expect(runBackOverride()).toBe(true);
    expect(step).toHaveBeenCalledTimes(1);
    rerender(<Screen onBack={null} />);
    expect(runBackOverride()).toBe(false);
    unmount();
  });
});
