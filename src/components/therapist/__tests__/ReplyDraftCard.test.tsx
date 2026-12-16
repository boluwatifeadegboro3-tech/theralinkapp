import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

const invoke = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));

import { ReplyDraftCard } from '../ReplyDraftCard';

describe('ReplyDraftCard', () => {
  beforeEach(() => invoke.mockReset());

  it('shows a draft that only fills the message box when chosen', async () => {
    invoke.mockResolvedValue({ data: { draft: "Thanks for letting me know, Maya. Let's look at it on Tuesday." }, error: null });
    const onUse = vi.fn();
    const { container } = render(<ReplyDraftCard therapistClientId="tc1" waitingSince="s1" clientName="Maya" onUse={onUse} />);
    expect(await screen.findByText(/Thanks for letting me know/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    expect(invoke).toHaveBeenCalledWith('therapist-reply-draft', expect.objectContaining({ body: expect.objectContaining({ therapist_client_id: 'tc1' }) }));
    fireEvent.click(screen.getByRole('button', { name: 'Use this' }));
    expect(onUse).toHaveBeenCalledWith("Thanks for letting me know, Maya. Let's look at it on Tuesday.");
    expect(screen.queryByText(/Thanks for letting me know/)).toBeNull();
  });

  it('gives no draft and points to safety steps when the message has crisis words', async () => {
    invoke.mockResolvedValue({ data: { crisis: true }, error: null });
    const { container } = render(<ReplyDraftCard therapistClientId="tc1" waitingSince="s1" clientName="Maya" onUse={vi.fn()} />);
    expect(await screen.findByText(/may need your safety steps/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Use this' })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows nothing when no draft can be made', async () => {
    invoke.mockResolvedValue({ data: {}, error: null });
    render(<ReplyDraftCard therapistClientId="tc1" waitingSince="s1" clientName="Maya" onUse={vi.fn()} />);
    await vi.waitFor(() => expect(screen.queryByText(/Drafting a reply/)).toBeNull());
    expect(screen.queryByRole('region')).toBeNull();
  });
});
