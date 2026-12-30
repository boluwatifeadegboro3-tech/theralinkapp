import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import '@/i18n';

const db = vi.hoisted(() => ({ insert: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  functions: { invoke: async (_: string, { body }: { body: { stage: string } }) => ({ data: body.stage === 'followup' ? { question: 'What would help most?' } : null, error: null }) },
  from: () => ({ insert: db.insert, select: () => ({ eq: () => ({ order: () => ({ limit: async () => ({ data: [{ theme: 'work' }] }) }) }) }) }),
} }));
const user = { id: 'u1' };
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user, profile: null, loading: false }) }));
vi.mock('@/hooks/useMemoryFacts', () => ({ useMemoryFacts: () => ({ facts: [], loading: false }) }));
vi.mock('@/lib/milestones', () => ({ fireMilestone: vi.fn() }));
vi.mock('@/lib/memory', () => ({ rememberFromText: async () => undefined }));
import Reflect from '../Reflect';

describe('Two guided questions', () => {
  beforeEach(() => { db.insert.mockReset().mockResolvedValue({ error: null }); });

  it('asks one question, then the next, and saves both answers', async () => {
    const { container } = render(<Reflect />, { initialEntries: ['/reflect'] });
    expect(screen.getByRole('heading', { level: 1, name: 'What has been sitting with you today?' })).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    expect(await screen.findByText('Not sure where to start?')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    const next = screen.getByRole('button', { name: 'Next question' });
    expect(next).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'My sister moved away' } });
    expect(screen.queryByText('Not sure where to start?')).not.toBeInTheDocument();
    fireEvent.click(next);

    expect(await screen.findByRole('heading', { level: 1, name: 'What would help most?' })).toBeInTheDocument();
    expect(screen.getByText('2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.getByRole('textbox')).toHaveFocus();
    // Back keeps the first answer, and going on keeps the second question.
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('textbox')).toHaveValue('My sister moved away');
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    fireEvent.change(await screen.findByRole('textbox', { name: 'What would help most?' }), { target: { value: 'Calling her' } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Save reflection' }));
    await waitFor(() => expect(db.insert).toHaveBeenCalledWith(expect.objectContaining({ a1: 'My sister moved away', q2: 'What would help most?', a2: 'Calling her' })));
  });
});
