import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({}) }) } }));

import { BetweenSessionActivity } from '../BetweenSessionActivity';
import type { Assignment } from '../types';

const guide: Assignment = {
  id: 'a1',
  client_id: 'c1',
  assignment_type: 'library_guide',
  suggestion_target: 'handling-family-tension',
  title: 'Try: Handling family tension',
  instructions: 'Read this before Tuesday and note one thing that fits.',
  due_date: null,
  status: 'assigned',
  created_at: '2026-12-06T10:00:00Z',
  client: { nickname: 'Drew' },
};

describe('Review on a practice you sent', () => {
  it('opens in place with what was sent, the note and where the client is', async () => {
    render(<BetweenSessionActivity assignments={[guide]} compact />);
    fireEvent.click(screen.getByRole('button', { name: /Review what you sent/ }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Library guide · Sent 6 Dec 2026');
    expect(dialog).toHaveTextContent('Read this before Tuesday');
    expect(dialog).toHaveTextContent('Where Drew is');
    expect(dialog).toHaveTextContent('Not started');
    expect(screen.getByRole('link', { name: /Read the guide/ })).toHaveAttribute('href', '/library/handling-family-tension');
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
