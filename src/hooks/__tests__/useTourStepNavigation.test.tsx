import { StrictMode, useEffect } from 'react';
import { act, render, waitFor, cleanup } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { useTourStepNavigation } from '../useTourStepNavigation';

afterEach(cleanup);

describe('tour navigation with consumed therapist tabs', () => {
  it('opens each step once without repeatedly restoring a cleared tab', async () => {
    let step = 1;
    const opened: string[] = [];
    function Console() {
      const location = useLocation();
      const navigate = useNavigate();
      useTourStepNavigation(true, String(step), `/therapist?tab=${step === 1 ? 'clients' : 'requests'}`);
      useEffect(() => {
        const tab = new URLSearchParams(location.search).get('tab');
        if (!tab) return;
        opened.push(tab);
        navigate('/therapist', { replace: true });
      }, [location.search, navigate]);
      return null;
    }
    const router = createMemoryRouter([{ path: '/therapist', element: <StrictMode><Console /></StrictMode> }], { initialEntries: ['/therapist'] });
    render(<RouterProvider router={router} />);
    await waitFor(() => expect(opened).toEqual(['clients']));
    expect(router.state.location.search).toBe('');
    step = 2;
    await act(async () => { await router.navigate('/therapist?refresh=1'); });
    await waitFor(() => expect(opened).toEqual(['clients', 'requests']));
    expect(router.state.location.search).toBe('');
  });
});