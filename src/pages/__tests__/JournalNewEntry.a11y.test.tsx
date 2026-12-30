import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(), functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: null, loading: false }) }));
vi.mock('@/hooks/useMemoryFacts', () => ({ useMemoryFacts: () => ({ facts: [], loading: false }) }));
vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ids: ['burnout', 'sleep', 'work'], customEntries: [] }) }));
vi.mock('@/hooks/useLinkedTherapist', () => ({ useLinkedTherapist: () => ({ hasTherapist: true, loading: false }) }));
import JournalNewEntry from '../JournalNewEntry';

describe('New journal entry', () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it('offers two ideas and the guided questions, and steps aside once writing starts', async () => {
    const { container } = render(<JournalNewEntry />, { initialEntries: ['/journal/new'] });
    const start = screen.getByRole('region', { name: 'Not sure where to start?' });
    const ideas = start.querySelectorAll('button');
    expect(ideas).toHaveLength(3);
    expect(ideas[2]).toHaveTextContent('Answer two guided questions');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /urgent help/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    const idea = ideas[0].textContent as string;
    fireEvent.click(ideas[0]);
    expect(screen.getByRole('textbox', { name: /on your mind/ })).toHaveValue(`${idea}\n\n`);
    expect(screen.queryByText('Not sure where to start?')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });
});
