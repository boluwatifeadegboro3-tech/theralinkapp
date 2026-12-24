import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import '@/i18n';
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
  fromLast: [{ status: 'Partly', agreed: 'Worry window', since: 'Worked once.' }],
  helped: [{ what: 'Football', said: '"Felt like me."', source: 'Check-in · Sat' }],
  changed: [{ tag: 'New', text: 'Linked it to caring for their mum.' }],
  recordOnly: false,
};

describe('GuideBriefView', () => {
  it('shows every part, opens a check-in conversation, and has no axe violations', async () => {
    const { container } = render(<GuideBriefView brief={brief} clientId="u1" clientName="Jordan" />);
    expect(screen.getByText('Points to talk about')).toBeInTheDocument();
    expect(screen.getByText('You could ask')).toBeInTheDocument();
    const row = await screen.findByRole('button', { expanded: false });
    fireEvent.click(row);
    expect(screen.getByText('Whole conversation')).toBeInTheDocument();
    expect(screen.queryByText(/\b\d+ of \d+\b/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
