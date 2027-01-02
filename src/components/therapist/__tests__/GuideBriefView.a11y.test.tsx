import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import '@/i18n';
const share = vi.hoisted(() => vi.fn().mockResolvedValue({ sent: 1 }));
vi.mock('@/lib/shareWithClient', () => ({ shareWithClients: share }));
vi.mock('@/hooks/useReading', () => ({ useReading: () => ({ read: (text: string) => text }) }));
import { GuideBriefView } from '../GuideBriefView';
import type { GuideBrief } from '@/lib/sessionBrief';

vi.mock('@/hooks/useSharingPending', () => ({ useSharingPending: () => false }));
vi.mock('../SharedEntrySheet', () => ({ SharedEntryDetailBody: () => <p>Whole conversation</p> }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: () => Promise.resolve({ data: [{ kind: 'check_in', id: 'c1', created_at: new Date().toISOString(), reflection_text: 'Sister didn’t reply.', feeling_tags: ['hurt'] }], error: null }),
  },
}));

const brief: GuideBrief = {
  since: 'Work took over the first week.',
  points: [{ title: 'The falling-out', why: 'They kept coming back to it.', said: [{ text: 'You never asked.', source: 'Letter · Fri 18 Dec' }], ask: ['What would feel fair?'] }],
  theirs: [{ title: 'Calling my sister', about: 'Added the evening after.', source: 'Added to your topics · Thu' }],
  focus: [{ title: 'Saying what they need', why: 'It fits the goal.', send: 'pleasing-small-no' }, { title: 'Sleep', why: 'Two late nights.', send: 'not-a-real-one' }],
  fromLast: [{ status: 'Partly', agreed: 'Worry window', since: 'Worked once.' }],
  helped: [{ what: 'Football', said: '"Felt like me."', source: 'Check-in · Sat' }],
  changed: [{ tag: 'New', text: 'Linked it to caring for their mum.' }],
  recordOnly: false,
};

describe('GuideBriefView', () => {
  it('shows every part, opens a check-in conversation, and has no axe violations', async () => {
    const { container } = render(<MemoryRouter><GuideBriefView brief={brief} clientId="u1" clientName="Jordan" sendTo={{ therapistId: 't1', clientId: 'u1', name: 'Jordan' }} safety={<p>No open safety flags.</p>} /></MemoryRouter>);
    for (const name of ['What to talk about', 'What Jordan wants to talk about', 'Where Theralink suggests you focus', 'What helped', 'Safety']) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    // Only an exercise that exists can be sent, and one tap sends it to this person.
    fireEvent.click(await screen.findByRole('button', { name: 'Send Practise a small no' }, { timeout: 5000 }));
    expect(screen.getAllByText(/You could send/)).toHaveLength(1);
    expect(share).toHaveBeenCalledWith('t1', expect.objectContaining({ clientIds: ['u1'], itemId: 'pleasing-small-no' }));
    expect(await screen.findByRole('button', { name: 'Practise a small no sent' })).toBeDisabled();
    expect(screen.getByText('You could ask')).toBeInTheDocument();
    const row = await screen.findByRole('button', { expanded: false });
    fireEvent.click(row);
    expect(screen.getByText('Whole conversation')).toBeInTheDocument();
    expect(screen.queryByText(/\b\d+ of \d+\b/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
