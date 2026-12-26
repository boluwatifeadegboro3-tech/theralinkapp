import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test/test-utils';
import { axe } from 'jest-axe';
import { VideoSessionCard } from '../VideoSessionCard';

const session = { id: 's1', therapist_client_id: 'c1', status: 'scheduled', duration_minutes: 50, notes: null, join_url: null, scheduled_for: new Date(Date.now() + 3 * 86400000).toISOString() } as never;

describe('an upcoming session', () => {
  it('has named buttons to move or cancel it, and nothing about the video provider', async () => {
    const move = vi.fn(); const cancel = vi.fn();
    const { container } = render(<VideoSessionCard session={session} onJoin={vi.fn()} onCancel={cancel} onReschedule={move} />);
    expect(container.textContent).not.toMatch(/jitsi|zoom/i);
    expect(screen.queryByRole('button', { name: 'Join video call' })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /reschedule/i }));
    expect(move).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel Session' }));
    expect(cancel).not.toHaveBeenCalled();
    expect(screen.getByText('Cancel Session?')).toBeInTheDocument();
  });
});
