import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { axe } from 'jest-axe';

const finishFocusStep = vi.fn();
vi.mock('@/lib/focusActionPlan', () => ({ finishFocusStep: (...a: unknown[]) => finishFocusStep(...a) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? _k }) }));

import { FocusStepFinishBar } from '../FocusStepFinishBar';

function Where() { const l = useLocation(); return <p data-testid="where">{l.pathname}{l.search}</p>; }

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <FocusStepFinishBar />
      <Routes><Route path="*" element={<Where />} /></Routes>
    </MemoryRouter>,
  );
}

describe("Today's Focus finish bar", () => {
  beforeEach(() => finishFocusStep.mockReset());

  it('shows on a Toolkit exercise opened from Today\'s Focus', () => {
    renderAt('/tools?from=right_now&step=s1');
    expect(screen.getByRole('button', { name: /done/i })).toBeInTheDocument();
  });

  it('is hidden on Moments, which finish the step themselves', () => {
    renderAt('/moments/anxious?from=right_now&step=s1');
    expect(screen.queryByRole('button', { name: /done/i })).toBeNull();
  });

  it('is hidden when the page was not opened from Today\'s Focus', () => {
    renderAt('/tools?tool=worry-tree');
    expect(screen.queryByRole('button', { name: /done/i })).toBeNull();
  });

  it('marks the step done and opens the next step', async () => {
    finishFocusStep.mockResolvedValue('/moments/ground?from=right_now&step=s2');
    renderAt('/emergency-calm?start=breathing&from=right_now&step=s1');
    fireEvent.click(screen.getByRole('button', { name: /done/i }));
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/moments/ground?from=right_now&step=s2'));
    expect(finishFocusStep).toHaveBeenCalledWith('s1', 'u1');
  });

  it('has no accessibility violations while showing', async () => {
    const { container } = renderAt('/tools?from=right_now&step=s1');
    expect(await axe(container)).toHaveNoViolations();
  });
});
