import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import '@/i18n';
const insert = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'client' } }) }));
vi.mock('@/hooks/useEveningFocusAreas', () => ({ useEveningFocusAreas: () => ({ isLoading: false, data: { life_experiences: [{ group: 'work_and_money', items: ['work_stressing_me'] }, { group: 'relationships', items: ['conflict_with_family'] }], custom_focus_areas: [] } }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert }) } }));
import EveningRitual from '../EveningRitual';
describe('evening ritual selected-area flow', () => {
  it('shows the work closing step accessibly and saves only the words entered at their matching step', async () => {
    const { container } = render(<EveningRitual />);
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'I am putting the inbox aside.' } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^close the day$/i }));
    await waitFor(() => expect(insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: 'client', mode: 'evening_ritual', free_text: 'Closing work and money tasks: I am putting the inbox aside.' })));
    expect(insert.mock.calls[0][0]).not.toHaveProperty('wellbeing_inputs');
  });
});