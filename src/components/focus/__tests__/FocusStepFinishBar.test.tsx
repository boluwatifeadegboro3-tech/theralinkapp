import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';

const finishFocusStep = vi.fn();
vi.mock('@/lib/focusActionPlan', () => ({ finishFocusStep: (...a: unknown[]) => finishFocusStep(...a) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/toolEntry', () => ({ TOOL_ENTRY_SAVED: 'theralink:tool-entry-saved' }));

import { FocusStepFinishBar } from '../FocusStepFinishBar';

function Where() { const l = useLocation(); return <p data-testid="where">{l.pathname}{l.search}</p>; }
const renderAt = (url: string) => render(
  <MemoryRouter initialEntries={[url]}><FocusStepFinishBar /><Routes><Route path="*" element={<Where />} /></Routes></MemoryRouter>,
);
const save = () => act(() => { window.dispatchEvent(new CustomEvent('theralink:tool-entry-saved')); });

describe("Today's Focus auto-finish", () => {
  beforeEach(() => finishFocusStep.mockReset());

  it('never shows a floating bar', () => {
    renderAt('/tools?from=right_now&step=s1');
    expect(screen.queryByRole('button', { name: /done/i })).toBeNull();
  });

  it('finishes the step and opens the next one when the exercise saves', async () => {
    finishFocusStep.mockResolvedValue('/moments/ground?from=right_now&step=s2');
    renderAt('/tools?tool=boundary&from=right_now&step=s1');
    save();
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/moments/ground?from=right_now&step=s2'));
    expect(finishFocusStep).toHaveBeenCalledWith('s1', 'u1');
  });

  it('does nothing when not opened from Today\'s Focus', () => {
    renderAt('/tools?tool=worry-tree');
    save();
    expect(finishFocusStep).not.toHaveBeenCalled();
  });

  it('leaves Moments to finish themselves', () => {
    renderAt('/moments/anxious?from=right_now&step=s1');
    save();
    expect(finishFocusStep).not.toHaveBeenCalled();
  });
});
