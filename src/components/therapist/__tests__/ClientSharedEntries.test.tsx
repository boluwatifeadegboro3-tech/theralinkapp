import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, within } from '@/test/test-utils';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { ClientSharedEntries } from '../ClientSharedEntries';
import { sharedEntryGroup } from '@/lib/sharedEntries';

const ROWS = [
  { id: 'c1', kind: 'check_in', tool_type: null, feeling_tags: ['anxious', 'tired'], reflection_text: 'Rough Sunday again.', entry_data: null, created_at: '2026-12-14T10:00:00Z', before_connection: false },
  { id: 't1', kind: 'tool', tool_type: 'thought_challenge', feeling_tags: null, reflection_text: null, entry_data: { thought: 'I messed up the report' }, created_at: '2026-12-13T10:00:00Z', before_connection: false },
  { id: 'c2', kind: 'check_in', tool_type: null, feeling_tags: ['calm'], reflection_text: 'Walked first.', entry_data: null, created_at: '2026-12-13T08:00:00Z', before_connection: false },
  { id: 'm1', kind: 'tool', tool_type: 'anxious_write', feeling_tags: null, reflection_text: null, entry_data: { reflection: 'The meeting tomorrow' }, created_at: '2026-12-12T10:00:00Z', before_connection: false },
  { id: 'k1', kind: 'capture', tool_type: null, feeling_tags: null, reflection_text: 'I keep replaying what you said', entry_data: null, created_at: '2026-11-02T10:00:00Z', before_connection: true },
];

describe('ClientSharedEntries', () => {
  beforeEach(() => rpc.mockReset());

  it('lists shared entries with words only, everything from one day together', async () => {
    rpc.mockResolvedValue({ data: ROWS, error: null });
    const { container } = render(<ClientSharedEntries clientId="u1" clientName="Jordan" />);
    expect(await screen.findByText(/Rough Sunday again/)).toBeInTheDocument();
    expect(rpc).toHaveBeenCalledWith('get_client_shared_entries_for_therapist', { p_client_id: 'u1', p_before: null, p_limit: 20 });
    expect(screen.getByText('I messed up the report')).toBeInTheDocument();
    expect(screen.getByText('Before connecting')).toBeInTheDocument();
    expect(screen.getByText('anxious, tired')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    expect(within(screen.getByRole('region', { name: /Sunday.*13/ })).getAllByRole('listitem')).toHaveLength(2);
    // Newest day first, each day in its own box.
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual([expect.stringMatching(/Monday.*14/), expect.stringMatching(/Sunday.*13/), expect.stringMatching(/Saturday.*12/), expect.stringMatching(/Monday.*2/)]);
  });

  it('opens an entry in full, and carries it to the topics or into a note', async () => {
    rpc.mockResolvedValue({ data: ROWS, error: null });
    const onAddTopic = vi.fn().mockResolvedValue(true);
    const onWriteNote = vi.fn();
    const { container } = render(<ClientSharedEntries clientId="u1" clientName="Jordan" onAddTopic={onAddTopic} onWriteNote={onWriteNote} />);
    fireEvent.click(await screen.findByRole('button', { name: /Rough Sunday again/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Write a note on this' }));
    expect(onWriteNote.mock.calls[0][0]).toMatch(/^“Rough Sunday again\.”\nCheck-in, /);
    fireEvent.click(screen.getByRole('button', { name: 'Add to topics' }));
    expect(onAddTopic.mock.calls[0][0]).toMatch(/^“Rough Sunday again\.”\nCheck-in, /);
    expect(await screen.findByRole('button', { name: 'Added to topics' })).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says so when nothing has been shared', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const { container } = render(<ClientSharedEntries clientId="u1" clientName="Jordan" />);
    expect(await screen.findByText(/Jordan has not shared anything yet/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("explains an empty page when the client hasn't chosen what to share", async () => {
    rpc.mockImplementation(async (name: string) => ({ data: name === 'client_sharing_choice_pending' ? true : [], error: null }));
    const { container } = render(<ClientSharedEntries clientId="u1" clientName="Jordan" />);
    expect(await screen.findByText("This client hasn't chosen what to share yet")).toBeInTheDocument();
    expect(screen.queryByText(/has not shared anything yet/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows an error instead of an empty list when the read fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'Unauthorized' } });
    render(<ClientSharedEntries clientId="u1" clientName="Jordan" />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't load/);
  });

  it('groups entries by kind', () => {
    expect(sharedEntryGroup({ kind: 'check_in', tool_type: null })).toBe('checkins');
    expect(sharedEntryGroup({ kind: 'capture', tool_type: null })).toBe('writing');
    expect(sharedEntryGroup({ kind: 'tool', tool_type: 'anxious_write' })).toBe('writing');
    expect(sharedEntryGroup({ kind: 'tool', tool_type: 'worry_time' })).toBe('practices');
  });
});
