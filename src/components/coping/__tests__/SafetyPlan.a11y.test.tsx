import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const h = vi.hoisted(() => ({ rpc: vi.fn(), fail: false }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...args: unknown[]) => { h.rpc(...args); return Promise.resolve({ error: h.fail ? { message: 'offline' } : null }); },
    from: () => {
      const chain: Record<string, unknown> = {};
      chain.select = () => chain; chain.eq = () => chain;
      chain.maybeSingle = () => Promise.resolve({ data: { warning_signs: 'I stop answering messages', people_to_contact: 'Rose', updated_at: '2026-12-12T10:00:00Z' }, error: null });
      return chain;
    },
  },
}));
import { SafetyPlan } from '../SafetyPlan';

beforeEach(() => { h.rpc.mockClear(); h.fail = false; });
const show = () => render(<SafetyPlan viewer="client" therapistId="t1" clientId="c1" otherName="Dr Cole" />);

describe('SafetyPlan for the client', () => {
  it('shows the plan with help one tap away, and no axe violations', async () => {
    const { container } = show();
    expect(await screen.findByText('Rose')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(screen.queryByText('Making my home safer')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('saves only what the client changed', async () => {
    const { container } = show();
    fireEvent.click(await screen.findByRole('button', { name: 'Change my plan' }));
    fireEvent.change(screen.getByLabelText('Making my home safer'), { target: { value: 'Rose keeps my tablets' } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.getByText('Rose keeps my tablets').tagName).toBe('DD'));
    expect(h.rpc).toHaveBeenCalledWith('update_my_safety_plan', { p_therapist_user_id: 't1', p_changes: { safer_space: 'Rose keeps my tablets' } });
  });
  it('keeps the words on screen when saving fails', async () => {
    h.fail = true;
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Change my plan' }));
    fireEvent.change(screen.getByLabelText('What helps me'), { target: { value: 'A walk' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Save' })).toBeEnabled();
    expect(screen.getByLabelText('What helps me')).toHaveValue('A walk');
  });
});
