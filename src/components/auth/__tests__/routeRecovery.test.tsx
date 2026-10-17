import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { RequireOnboarding } from '../RequireOnboarding';
import { RequireTherapist } from '../RequireTherapist';

const state = vi.hoisted(() => ({
  auth: { user: { id: 'account-a' }, profile: null as null | { onboarding_completed: boolean }, loading: false, userRole: 'client', refreshProfile: vi.fn() },
  query: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ useAuth: () => state.auth }));
vi.mock('@/components/SplashScreen', () => ({ SplashScreen: () => <div>Waiting</div> }));
vi.mock('@/components/ErrorFallback', () => ({ ErrorFallback: ({ onRetry }: { onRetry: () => void }) => <button onClick={onRetry}>Retry</button> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ limit: state.query }) }) }) }) } }));

describe('account-dependent route recovery', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    state.auth.profile = null;
    state.auth.userRole = 'client';
    state.query.mockReturnValue(new Promise(() => {}));
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });

  it('offers recovery after 8 seconds without exposing content when a profile is missing', async () => {
    render(<MemoryRouter><RequireOnboarding><div>Private content</div></RequireOnboarding></MemoryRouter>);
    await act(async () => { await vi.advanceTimersByTimeAsync(8000); });
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
  });

  it('offers recovery after 8 seconds for a stalled approval lookup without granting access', async () => {
    render(<MemoryRouter><RequireTherapist><div>Console</div></RequireTherapist></MemoryRouter>);
    await act(async () => { await vi.advanceTimersByTimeAsync(8000); });
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.queryByText('Console')).not.toBeInTheDocument();
  });

  it('shows recovery for a rejected approval lookup', async () => {
    state.query.mockRejectedValue(new Error('Network unavailable'));
    render(<MemoryRouter><RequireTherapist><div>Console</div></RequireTherapist></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.queryByText('Console')).not.toBeInTheDocument();
  });

  it('allows confirmed therapist roles without an approval lookup', () => {
    state.auth.userRole = 'therapist';
    render(<MemoryRouter><RequireTherapist><div>Console</div></RequireTherapist></MemoryRouter>);
    expect(screen.getByText('Console')).toBeInTheDocument();
    expect(state.query).not.toHaveBeenCalled();
  });
});