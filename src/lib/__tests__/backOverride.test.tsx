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

describe('back step that is itself the history back', () => {
  it('runs once and lets the nested call fall through instead of looping', () => {
    let calls = 0;
    let nested: boolean | null = null;
    const goBack = () => { calls += 1; nested = runBackOverride(); };
    render(<Screen onBack={goBack} />);
    expect(runBackOverride()).toBe(true);
    expect(calls).toBe(1);
    expect(nested).toBe(false);
  });
});
