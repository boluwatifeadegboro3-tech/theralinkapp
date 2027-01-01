import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { useLocation } from 'react-router-dom';
import { fireEvent, render, screen } from '@/test/test-utils';

const h = vi.hoisted(() => ({
  auth: { user: { id: 'u1' } },
  tables: {
    therapist_assignments: [
      { id: 'a1', title: 'Handling family tension', instructions: 'Notice which part sounds like home.', assignment_type: 'library_guide', suggestion_target: 'family-tension', status: 'assigned' },
      { id: 'a2', title: 'Write about Sunday', instructions: 'What felt heavy?', assignment_type: 'journal', status: 'assigned' },
    ],
    user_module_bookmarks: [{ tool_type: 'energy-audit' }],
  } as Record<string, unknown[]>,
}));
vi.mock('@/lib/auth', async (orig) => ({ ...(await orig<object>()), useAuth: () => h.auth }));
vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ suggestIds: ['burnt_out'], loading: false }) }));
vi.mock('@/integrations/supabase/client', () => {
  const query = (table: string) => {
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'neq', 'not', 'is', 'in', 'order', 'limit', 'lte', 'gte', 'maybeSingle', 'single']) q[m] = () => q;
    q.then = (ok: (r: unknown) => unknown) => Promise.resolve({ data: h.tables[table] ?? [], error: null }).then(ok);
    return q;
  };
  return { supabase: { from: query, rpc: () => Promise.resolve({ data: [], error: null }), functions: { invoke: () => Promise.resolve({ data: null, error: null }) }, auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});

import { AllToolsHub } from '../AllToolsHub';

const Where = () => { const l = useLocation(); return <p data-testid="where">{l.pathname + l.search}</p>; };

describe('Toolkit exercises', () => {
  it('shows topics, what a therapist sent and saved exercises, and no exercise list', async () => {
    const { container } = render(<AllToolsHub />);
    expect(await screen.findByRole('list', { name: 'From your therapist' })).toBeInTheDocument();
    expect(await screen.findByRole('list', { name: 'Saved exercises' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Running on empty' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /burnout check/i })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the therapist\'s note before opening what they sent', async () => {
    const { container } = render(<><AllToolsHub /><Where /></>);
    fireEvent.click(await screen.findByRole('button', { name: 'Handling family tension' }));
    expect(screen.getByText('Notice which part sounds like home.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByTestId('where')).toHaveTextContent('/library?guide=family-tension');
  });

  it('opens a writing task straight away, with the note as its question', async () => {
    render(<><AllToolsHub /><Where /></>);
    fireEvent.click(await screen.findByRole('button', { name: 'Write about Sunday' }));
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/journal\/new\?.*prompt=What\+felt\+heavy/);
  });

  it('opens a topic, then an exercise that says when to use it, and Back returns to the topic', async () => {
    render(<AllToolsHub />);
    fireEvent.click(await screen.findByRole('button', { name: 'Running on empty' }));
    fireEvent.click(screen.getByRole('button', { name: /energy audit/i }));
    expect(await screen.findByRole('heading', { level: 1, name: /energy audit/i })).toBeInTheDocument();
    expect(await screen.findByText('When to use it')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /back/i })[0]);
    expect(screen.getByRole('heading', { level: 1, name: 'Running on empty' })).toBeInTheDocument();
  });
});
