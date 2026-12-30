import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import '@/i18n';
import FocusAreas from '../FocusAreas';

const saved = vi.hoisted(() => ({ life_experiences: [] as unknown[], custom_focus_areas: [] as string[] }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'account-a' }, refreshProfile: async () => {} }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/hooks/useSmartBack', () => ({ useSmartBack: () => ({ goBack: vi.fn() }) }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: async () => {} }) }));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: vi.fn().mockResolvedValue({}) }));
vi.mock('@/lib/focusPlanDirty', () => ({ markFocusPlanDirty: vi.fn(), clearFocusPlanDirty: vi.fn(), setFocusRegenInFlight: vi.fn() }));
vi.mock('@/components/transitions/SoftTransition', () => ({ SoftTransition: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({
  select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { ...saved, focus_area_context: {} } }) }) }),
  update: () => ({ eq: async () => ({ error: null }) }),
}) } }));

describe('Focus areas choices', () => {
  it('switches areas with photo buttons and ticks list rows, with no a11y violations', async () => {
    const { container } = render(<MemoryRouter initialEntries={['/profile/focus-areas']}><FocusAreas /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('heading', { level: 1, name: 'What would you like help with?' })).toBeInTheDocument();
    const first = screen.getAllByRole('button', { pressed: false }).find((b) => b.closest('ul'));
    expect(first).toBeDefined();
    fireEvent.click(first!);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText('1 chosen').length).toBeGreaterThan(0);
    const rows = () => container.querySelectorAll('ul > li').length;
    expect(rows()).toBe(5);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(rows()).toBeGreaterThan(7);
    fireEvent.click(screen.getByRole('button', { name: 'Relationships' }));
    expect(screen.getByRole('heading', { level: 2, name: /relationships/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens on what was chosen, keeps the list short, and keeps "Type your own" in view', async () => {
    saved.life_experiences = [{ group: 'daily_life_and_self', items: ['anger_dont_know'] }];
    saved.custom_focus_areas = ['My exam'];
    const { container } = render(<MemoryRouter initialEntries={['/profile/focus-areas']}><FocusAreas /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    const rows = () => [...container.querySelectorAll('section[aria-labelledby="focus-group-title"] li button')];
    expect(rows()).toHaveLength(5);
    expect(rows()[0]).toHaveAttribute('aria-pressed', 'true');
    expect(rows()[0]).toHaveTextContent(/anger/);
    // Ticking another never moves the rows under the finger.
    const before = rows().map((r) => r.textContent);
    fireEvent.click(rows()[3]);
    expect(rows().map((r) => r.textContent)).toEqual(before);
    expect(screen.getByRole('textbox', { name: 'Something else' })).toHaveAttribute('placeholder', 'Type your own…');
    expect(screen.getByRole('button', { name: 'Remove: My exam' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(rows()).toHaveLength(15);
    expect(rows()[5]).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
    saved.life_experiences = []; saved.custom_focus_areas = [];
  });

  it('asks for more with one line of explanation and a named box for each thing', async () => {
    saved.life_experiences = [{ group: 'daily_life_and_self', items: ['burnt_out'] }];
    const { container } = render(<MemoryRouter initialEntries={['/profile/focus-areas?step=details']}><FocusAreas /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('heading', { level: 1, name: 'Tell us a little more' })).toBeInTheDocument();
    expect(screen.getAllByText(/optional/i)).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: /burnt out/ })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Your usual day' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    saved.life_experiences = [];
  });
});
