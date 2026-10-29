import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useMomentNavigate, useMomentState } from '../useMomentState';
import { momentReturnRoute } from '@/lib/momentContinuity';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'client-a' } }) }));
beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

it('restores the exact question and writing after a Thera detour', async () => {
  function Moment() {
    const [step, setStep] = useMomentState('step', 0);
    const [writing, setWriting] = useMomentState('writing', '');
    const navigate = useMomentNavigate();
    return <><input aria-label="Writing" value={writing} onChange={(event) => setWriting(event.target.value)} /><span>{step}</span><button onClick={() => setStep(1)}>Next</button><button onClick={() => navigate('/thera?from=moment_anxious')}>Thera</button></>;
  }
  function Chat() {
    const navigate = useNavigate();
    return <button onClick={() => {
      const route = momentReturnRoute(router.state.location.search ? new URLSearchParams(router.state.location.search).get('returnTo') : null);
      if (route) void navigate(route, { replace: true });
    }}>Back</button>;
  }
  const router = createMemoryRouter([{ path: '/moments/anxious', element: <Moment /> }, { path: '/thera', element: <Chat /> }], { initialEntries: ['/moments/anxious?from=right_now&step=first'] });
  render(<RouterProvider router={router} />);
  fireEvent.change(screen.getByLabelText('Writing'), { target: { value: 'Tomorrow’s commute' } });
  fireEvent.click(screen.getByText('Next'));
  fireEvent.click(screen.getByText('Thera'));
  await waitFor(() => expect(router.state.location.pathname).toBe('/thera'));
  fireEvent.click(screen.getByText('Back'));
  await waitFor(() => expect(screen.getByLabelText('Writing')).toHaveValue('Tomorrow’s commute'));
  expect(screen.getByText('1')).toBeInTheDocument();
  expect(router.state.location.search).toBe('?from=right_now&step=first');
});