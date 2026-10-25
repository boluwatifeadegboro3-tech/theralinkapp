import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { RequireAuth } from '../RequireAuth';

const auth = vi.hoisted(() => ({ user: null as null | { id: string }, loading: false }));
vi.mock('@/lib/auth', () => ({ useAuth: () => auth }));
vi.mock('@/components/SplashScreen', () => ({ SplashScreen: () => <div /> }));
function Destination() {
  const location = useLocation();
  return <output>{location.pathname + location.search + location.hash}</output>;
}
afterEach(() => { cleanup(); auth.user = null; });
describe('private email links', () => {
  it('requires sign-in and carries the original destination', async () => {
    render(<MemoryRouter initialEntries={['/progress?tab=patterns#what-helps']}><Routes>
      <Route path="/progress" element={<RequireAuth><Destination /></RequireAuth>} />
      <Route path="/auth" element={<Destination />} />
    </Routes></MemoryRouter>);
    expect((await screen.findByRole('status')).textContent).toBe('/auth?redirect=%2Fprogress%3Ftab%3Dpatterns%23what-helps');
  });
  it('retains the email page for an already signed-in visitor', () => {
    auth.user = { id: 'account-a' };
    render(<MemoryRouter initialEntries={['/progress?tab=patterns#what-helps']}><RequireAuth><Destination /></RequireAuth></MemoryRouter>);
    expect(screen.getByRole('status').textContent).toBe('/progress?tab=patterns#what-helps');
  });
});