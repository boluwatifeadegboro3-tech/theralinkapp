import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FocusAreas from '../FocusAreas';

const mocks = vi.hoisted(() => ({ update: vi.fn(), invoke: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'account-a' }, refreshProfile: async () => {} }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/hooks/useSmartBack', () => ({ useSmartBack: () => ({ goBack: vi.fn() }) }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: async () => {} }) }));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: mocks.invoke }));
vi.mock('@/lib/focusPlanDirty', () => ({
  markFocusPlanDirty: vi.fn(),
  isFocusPlanDirty: vi.fn(() => false),
  clearFocusPlanDirty: vi.fn(),
  setFocusRegenInFlight: vi.fn(),
  focusRegenInFlight: vi.fn(() => null),
}));
vi.mock('@/components/transitions/SoftTransition', () => ({ SoftTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({
  select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { life_experiences: [], custom_focus_areas: ['Work stress'], focus_area_context: {} } }) }) }),
  update: (payload: unknown) => ({ eq: () => mocks.update(payload) }),
}) } }));

describe('focus-area context saving', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    mocks.update.mockResolvedValue({ error: null });
    mocks.invoke.mockResolvedValue({});
  });
  afterEach(async () => { cleanup(); await act(async () => { await Promise.resolve(); }); vi.clearAllTimers(); vi.useRealTimers(); vi.clearAllMocks(); });

  it('keeps the latest per-area detail when the usual day is edited before the debounce finishes', async () => {
    render(<MemoryRouter initialEntries={['/profile/focus-areas?step=details']}><FocusAreas /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    fireEvent.change(screen.getByRole('textbox', { name: 'Work stress' }), { target: { value: 'Night shifts make mornings difficult' } });
    expect(mocks.update).not.toHaveBeenCalled();
    fireEvent.change(screen.getAllByRole('textbox').slice(-1)[0], { target: { value: 'Up at 7, work 9 to 5' } });
    await act(async () => { await vi.advanceTimersByTimeAsync(900); });
    expect(mocks.update).toHaveBeenCalledTimes(1);
    expect(mocks.update.mock.calls[0]?.[0]).toMatchObject({
      custom_focus_areas: ['Work stress'],
      focus_area_context: { 'Work stress': 'Night shifts make mornings difficult', __my_day: 'Up at 7, work 9 to 5' },
    });
  });

  it('flushes a pending context edit once when leaving rather than discarding it', async () => {
    const view = render(<MemoryRouter initialEntries={['/profile/focus-areas?step=details']}><FocusAreas /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    fireEvent.change(screen.getByRole('textbox', { name: 'Work stress' }), { target: { value: 'I work until midnight' } });
    view.unmount();
    await act(async () => { await Promise.resolve(); });
    expect(mocks.update).toHaveBeenCalledTimes(1);
    expect(mocks.update.mock.calls[0]?.[0]).toMatchObject({ focus_area_context: { 'Work stress': 'I work until midnight' } });
  });
});