import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { act, fireEvent, render, screen, waitFor, within } from '@/test/test-utils';
import { runBackOverride } from '@/lib/backOverride';

const h = vi.hoisted(() => ({
  records: [] as Record<string, unknown>[],
  additions: [] as Record<string, unknown>[],
  plan: null as Record<string, unknown> | null,
  calls: [] as { fn: string; args: Record<string, unknown> }[],
  failRpc: false,
  failRead: false,
  country: null as string | null,
}));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 't1' }, userRole: 'therapist', profile: { country: h.country } }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (fn: string, args: Record<string, unknown>) => {
      h.calls.push({ fn, args });
      return Promise.resolve(h.failRpc ? { data: null, error: { message: 'offline' } } : { data: args.p_finish ? '2026-12-26T15:40:00Z' : null, error: null });
    },
    from: (table: string) => {
      const rows = table === 'therapist_safety_records' ? h.records : h.additions;
      const chain: Record<string, unknown> = {};
      for (const k of ['select', 'eq', 'not']) chain[k] = () => chain;
      chain.order = () => Promise.resolve(h.failRead ? { data: null, error: { message: 'offline' } } : { data: rows, error: null });
      chain.maybeSingle = () => Promise.resolve({ data: h.plan, error: null });
      return chain;
    },
  },
}));

import { SafetyPage } from '../SafetyPage';

const show = (props: Partial<React.ComponentProps<typeof SafetyPage>> = {}) =>
  render(<SafetyPage connectionId="tc1" clientUserId="c1" therapistId="t1" name="Amara" {...props} />);
const saves = () => h.calls.filter((c) => c.fn === 'save_safety_record');
const finished = { id: 'r1', therapist_client_id: 'tc1', client_label: 'Amara', kind: 'conversation', content: { told: ['thoughts'], words: 'Some nights' }, review_on: '2027-01-09', created_at: '2026-12-12T10:00:00Z', saved_at: '2026-12-12T10:30:00Z' };

beforeEach(() => {
  Object.assign(h, { records: [], additions: [], plan: null, calls: [], failRpc: false, failRead: false, country: 'United Kingdom' });
  localStorage.clear();
  window.scrollTo = vi.fn() as never;
});

describe('SafetyPage', () => {
  it('opens on what can be done, with earlier records, and no axe violations', async () => {
    h.records = [finished, { ...finished, id: 'r2', kind: 'safeguarding', saved_at: null }];
    const { container } = show();
    expect(await screen.findByRole('heading', { name: 'Draft' })).toBeInTheDocument();
    expect(screen.getByText(/Look at this again on/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Someone is in danger now' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says so when records cannot be read, and still opens every step', async () => {
    h.failRead = true;
    show();
    expect(await screen.findByRole('button', { name: /try again/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Someone is in danger now' }));
    expect(screen.getByRole('heading', { name: 'Someone is in danger now' })).toBeInTheDocument();
  });

  it('walks through a safety conversation without any score and finishes it', async () => {
    const { container } = show();
    fireEvent.click(await screen.findByRole('button', { name: /^Safety conversation/ }));
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'None of these' }));
    fireEvent.click(screen.getByRole('button', { name: 'A plan' }));
    expect(screen.getByRole('button', { name: 'None of these' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Someone is in danger now' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('In their own words'), { target: { value: 'Some nights I cannot see a way' } });
    expect(await axe(container)).toHaveNoViolations();
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument();
    expect(screen.getByText(/Some nights I cannot see a way/)).toBeInTheDocument();
    expect(screen.getByText(/There is no score/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    // Back goes to the part before, never out of the page.
    act(() => { runBackOverride(); });
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Add to this record' })).toBeInTheDocument();
    expect(saves()[saves().length - 1].args).toMatchObject({ p_finish: true, p_kind: 'conversation', p_therapist_client_id: 'tc1', p_content: { told: ['plan'], words: 'Some nights I cannot see a way' } });
    expect(new Set(saves().map((s) => s.args.p_id)).size).toBe(1);
    expect(screen.getByRole('button', { name: 'Make a safety plan' })).toBeInTheDocument();
  });

  it('calls the number of the country on their profile, never of the browser language', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Someone is in danger now' }));
    expect(screen.getByRole('link', { name: /Call emergency services/ })).toHaveAttribute('href', 'tel:999');
    fireEvent.click(screen.getByRole('button', { name: 'They are somewhere else' }));
    fireEvent.change(screen.getByLabelText('Where are they now?'), { target: { value: 'US' } });
    expect(screen.getByRole('link', { name: /Call emergency services/ })).toHaveAttribute('href', 'tel:911');
    expect(screen.getByText(/Emergency numbers only work inside their own country/)).toBeInTheDocument();
  });

  it('asks where they are instead of guessing a number when no country is known', async () => {
    h.country = null;
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Someone is in danger now' }));
    expect(screen.getByLabelText('Where are they now?')).toHaveValue('');
    expect(screen.queryByRole('link', { name: /Call emergency services/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'See crisis lines and emergency numbers' })).toHaveAttribute('href', '/get-help');
  });

  it('keeps the words and does not pretend to have saved when saving fails', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Someone is in danger now' }));
    fireEvent.click(screen.getByRole('button', { name: 'Write down what happened' }));
    fireEvent.change(screen.getByLabelText('What happened'), { target: { value: 'Called at 15:05' } });
    h.failRpc = true;
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Not saved yet. Your words are still here.')).toBeInTheDocument();
    expect(screen.getByLabelText('What happened')).toHaveValue('Called at 15:05');
    h.failRpc = false;
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Add to this record' })).toBeInTheDocument();
  });

  it('stores nothing until something is answered, and sends what is typed when the page closes', async () => {
    const { unmount } = show();
    fireEvent.click(await screen.findByRole('button', { name: /^Safeguarding/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(saves()).toHaveLength(0);
    fireEvent.change(screen.getByLabelText('Who they are'), { target: { value: 'Nephew, 7' } });
    unmount();
    await waitFor(() => expect(saves()).toHaveLength(1));
    expect(saves()[0].args).toMatchObject({ p_finish: false, p_content: { whoWords: 'Nephew, 7' } });
  });

  it('puts the emergency call first in safeguarding when someone is in danger, and lists where to report', async () => {
    const { container } = show();
    fireEvent.click(await screen.findByRole('button', { name: /^Safeguarding/ }));
    fireEvent.click(screen.getByRole('button', { name: 'A child' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Are they in danger right now?' })).getByRole('button', { name: 'Yes' }));
    expect(screen.getByText('Call first. You can finish this later.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /emergency/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Tell your supervisor/ }));
    expect(screen.getByRole('checkbox', { name: /Tell your supervisor/ })).toBeChecked();
    expect(screen.getAllByRole('link').some((l) => /^https:/.test(l.getAttribute('href') ?? ''))).toBe(true);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows a finished record with no way to edit it, only to add to it', async () => {
    h.records = [finished];
    h.additions = [{ id: 'a1', body: 'Called on Thursday', created_at: '2026-12-15T10:00:00Z' }];
    const { container } = show();
    fireEvent.click(await screen.findByRole('button', { name: /Look at this again on/ }));
    expect(await screen.findByText('Called on Thursday')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit|change|delete|save$/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Add to this record' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Add to this record' }), { target: { value: 'Safer now' } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(screen.getByText('Safer now').tagName).toBe('P'));
    expect(h.calls[h.calls.length - 1]).toMatchObject({ fn: 'add_to_safety_record', args: { p_record_id: 'r1', p_body: 'Safer now' } });
  });

  it('offers no shared plan for an imported client, who has no account to open it', async () => {
    show({ clientUserId: null });
    expect(await screen.findByRole('button', { name: /^Safety conversation/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Safety plan/ })).toBeNull();
  });
});
