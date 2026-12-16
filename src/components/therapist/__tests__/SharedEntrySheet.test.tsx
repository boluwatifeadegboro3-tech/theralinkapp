import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, within } from '@/test/test-utils';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { ClientSharedEntries } from '../ClientSharedEntries';
import { entryFields, humaniseKey } from '@/lib/sharedEntryDetail';

const ROWS = [
  { id: 'c1', kind: 'check_in', tool_type: null, feeling_tags: ['anxious'], reflection_text: 'Rough Sunday again.', entry_data: null, created_at: '2026-12-14T10:00:00Z', before_connection: false },
  { id: 't1', kind: 'tool', tool_type: 'thought_challenge', feeling_tags: null, reflection_text: null, entry_data: { thought: 'I messed up the report' }, created_at: '2026-12-13T10:00:00Z', before_connection: false },
];

const CHECKIN = {
  kind: 'check_in',
  created_at: '2026-12-14T21:40:00Z',
  opening_question: "What's been on your mind today?",
  opening_answer: 'Rough Sunday again.',
  turns: [
    { question: "What's been on your mind today?", answer: 'Rough Sunday again.' },
    { question: 'What part of the review worries you most?', answer: "That I'll freeze." },
  ],
  one_sentence: null, prompt_response: null, free_text: null, trigger_text: null,
  feeling_words: ['anxious', 'tired'], own_word: null, body_zones: ['chest'], carrying: null,
  plan: [{ title: 'Write three points to bring', detail: 'Before Monday' }],
  helped: 'somewhat',
};

const TOOL = {
  kind: 'tool', created_at: '2026-12-13T19:05:00Z', completed_at: '2026-12-13T19:05:00Z', tool_type: 'thought_challenge',
  entry_data: { situation: 'Manager went quiet', balancedThought: 'She was thinking it through', mood_after: 'better', user_id: 'x', stress_int: 7 },
};

function setup(detail: unknown) {
  rpc.mockImplementation((fn: string) =>
    Promise.resolve(fn === 'get_client_shared_entries_for_therapist' ? { data: ROWS, error: null } : { data: detail, error: null }),
  );
  return render(<ClientSharedEntries clientId="u1" clientName="Jordan" />);
}

describe('Shared entry detail', () => {
  beforeEach(() => rpc.mockReset());

  it('opens a check-in with the whole conversation, plan and feeling words', async () => {
    setup(CHECKIN);
    fireEvent.click(await screen.findByRole('button', { name: /Rough Sunday again/ }));
    const sheet = await screen.findByRole('dialog');
    expect(await within(sheet).findByText("That I'll freeze.")).toBeInTheDocument();
    expect(rpc).toHaveBeenCalledWith('get_client_shared_entry_for_therapist', { p_client_id: 'u1', p_kind: 'check_in', p_entry_id: 'c1' });
    // The opening answer is shown once, not repeated from the turns.
    expect(within(sheet).getAllByText('Rough Sunday again.')).toHaveLength(1);
    expect(within(sheet).getByText('Write three points to bring')).toBeInTheDocument();
    expect(within(sheet).getByText('tired')).toBeInTheDocument();
    expect(within(sheet).getByText('chest')).toBeInTheDocument();
    expect(await axe(sheet)).toHaveNoViolations();
  });

  it('opens a practice with every answer labelled and no numbers', async () => {
    setup(TOOL);
    fireEvent.click(await screen.findByRole('button', { name: /I messed up the report/ }));
    const sheet = await screen.findByRole('dialog');
    expect(await within(sheet).findByText('She was thinking it through')).toBeInTheDocument();
    expect(within(sheet).getByText('Balanced thought')).toBeInTheDocument();
    expect(within(sheet).getByText('Afterwards')).toBeInTheDocument();
    expect(within(sheet).queryByText('7')).toBeNull();
    expect(await axe(sheet)).toHaveNoViolations();
  });

  it('labels fields and hides bookkeeping and scores', () => {
    expect(humaniseKey('nextMove')).toBe('Next move');
    expect(humaniseKey('evidence_for')).toBe('Evidence for');
    expect(entryFields({ id: '1', mood_int: 3, wellbeing_score: 50, facts: 'It rained', list: ['a', 'b'] })).toEqual([
      { label: 'Facts', value: 'It rained' },
      { label: 'List', value: 'a\nb' },
    ]);
  });
});
