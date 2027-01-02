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
  short: 'A busy week, then steadier.',
  since: 'Work took over the first week.',
  days: [{ day: 'Tue 29 Dec', text: 'Said no to Saturday.', felt: 'proud' }],
  points: [{ title: 'The falling-out', why: 'They kept coming back to it.', said: [{ text: 'You never asked.', source: 'Letter · Fri 18 Dec' }], ask: ['What would feel fair?'] }],
  theirs: [{ title: 'Calling my sister', about: 'Added the evening after.', source: 'Added to your topics · Thu' }],
  focus: [{ title: 'Saying what they need', why: 'It fits the goal.', send: 'pleasing-small-no' }, { title: 'Sleep', why: 'Two late nights.', send: 'not-a-real-one' }],
  fromLast: [{ status: 'Partly', agreed: 'Worry window', since: 'Worked once.' }],
  helped: [{ what: 'Football', said: '"Felt like me."', source: 'Check-in · Sat' }],
  changed: [{ tag: 'New', text: 'Linked it to caring for their mum.' }],
  recordOnly: false,
};

describe('GuideBriefView', () => {
  it('keeps safety on top, splits the rest in three, opens a check-in conversation, and has no axe violations', async () => {
    const { container } = render(<MemoryRouter><GuideBriefView brief={brief} clientId="u1" clientName="Jordan" sendTo={{ therapistId: 't1', clientId: 'u1', name: 'Jordan' }} safety={<p>No open safety flags.</p>} /></MemoryRouter>);
    for (const name of ['In short', 'Start with these', 'Jordan wants to talk about', 'Theralink suggests']) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Safety' })).toHaveTextContent('No open safety flags.');
    expect(screen.queryByRole('heading', { name: 'Day by day' })).toBeNull();
    for (const title of ['Calling my sister', 'Saying what they need', 'Sleep']) fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${title}`) }));
    expect(screen.getByText('Added the evening after.')).toBeInTheDocument();
    // Only an exercise that exists can be sent, and one tap sends it to this person.
    fireEvent.click(await screen.findByRole('button', { name: 'Send Practise a small no' }, { timeout: 5000 }));
    expect(screen.getAllByText(/You could send/)).toHaveLength(1);
    expect(share).toHaveBeenCalledWith('t1', expect.objectContaining({ clientIds: ['u1'], itemId: 'pleasing-small-no' }));
    expect(await screen.findByRole('button', { name: 'Practise a small no sent' })).toBeDisabled();
    expect(screen.getByText('You could ask')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Their week' }));
    for (const name of ['How their time has been', 'Day by day', 'What Jordan said helped']) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Sister didn’t reply/ }));
    expect(screen.getByText('Whole conversation')).toBeInTheDocument();
    expect(screen.queryByText(/\b\d+ of \d+\b/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Last time' }));
    expect(screen.getByText('Worry window')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'What you agreed' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens a brief saved before "In short" was added, with its longer words on top', () => {
    render(<MemoryRouter><GuideBriefView brief={{ ...brief, short: '' }} clientId={null} clientName="Jordan" /></MemoryRouter>);
    expect(screen.getByRole('region', { name: 'How their time has been' })).toHaveTextContent('Work took over the first week.');
  });
});
