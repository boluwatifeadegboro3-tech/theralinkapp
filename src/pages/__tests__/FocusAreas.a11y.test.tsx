import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import '@/i18n';
import FocusAreas from '../FocusAreas';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'account-a' }, refreshProfile: async () => {} }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/hooks/useSmartBack', () => ({ useSmartBack: () => ({ goBack: vi.fn() }) }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: async () => {} }) }));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: vi.fn().mockResolvedValue({}) }));
vi.mock('@/lib/focusPlanDirty', () => ({ markFocusPlanDirty: vi.fn(), clearFocusPlanDirty: vi.fn(), setFocusRegenInFlight: vi.fn() }));
vi.mock('@/components/transitions/SoftTransition', () => ({ SoftTransition: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({
  select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { life_experiences: [], custom_focus_areas: [], focus_area_context: {} } }) }) }),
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
    expect(rows()).toBe(6);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(rows()).toBeGreaterThan(7);
    fireEvent.click(screen.getByRole('button', { name: 'Relationships' }));
    expect(screen.getByRole('heading', { level: 2, name: /relationships/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
