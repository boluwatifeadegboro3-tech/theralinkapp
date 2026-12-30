import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import type { VideoSession } from '@/hooks/useVideoSessions';
import { isStillOn, LaterSessions, NextSession, PastSessions } from '../ClientSessions';

const NOW = new Date('2027-01-05T10:00:00Z').getTime();
const session = (minutesAway: number, status = 'scheduled', id = 's1') =>
  ({ id, status, scheduled_for: new Date(NOW + minutesAway * 60_000).toISOString(), duration_minutes: 50, notes: null }) as unknown as VideoSession;
const changes = { therapistName: 'Dr Ama', onMove: vi.fn(), onCancel: vi.fn() };
const show = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('A client’s sessions', () => {
  it('keeps a session in reach until it ends, so someone late can still join', () => {
    expect(isStillOn(session(-20), NOW)).toBe(true);
    expect(isStillOn(session(-51), NOW)).toBe(false);
    expect(isStillOn(session(-51, 'active'), NOW)).toBe(true);
    expect(isStillOn(session(60, 'cancelled'), NOW)).toBe(false);
  });

  it('offers the calendar first and Join from ten minutes before', async () => {
    const { container, unmount } = show(<NextSession session={session(60)} now={NOW} {...changes} />);
    expect(screen.getByRole('button', { name: 'Add to calendar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Join session' })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    show(<NextSession session={session(9)} now={NOW} {...changes} />);
    expect(screen.getByRole('button', { name: 'Join session' })).toBeInTheDocument();
  });

  it('does not offer to move or cancel a session that has begun', () => {
    show(<NextSession session={session(-5)} now={NOW} {...changes} />);
    expect(screen.getByRole('button', { name: 'Join session' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel session' })).not.toBeInTheDocument();
  });

  it('lists booked and requested times together, in order, each with its own actions', async () => {
    const onCancelAsked = vi.fn();
    const { container } = show(
      <LaterSessions {...changes} booked={[session(3000)]} cancellingId={null} onCancelAsked={onCancelAsked}
        asked={[{ id: 'r1', proposed_time: new Date(NOW + 1000 * 60_000).toISOString(), client_note: 'After work' }]} />,
    );
    const lines = container.querySelectorAll('summary');
    expect(lines[0]).toHaveTextContent('Requested');
    expect(lines[1]).toHaveTextContent('Booked');
    fireEvent.click(lines[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancelAsked).toHaveBeenCalledWith('r1');
    container.querySelectorAll('details').forEach((d) => { d.open = true; });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows past sessions as dates, and says when one was cancelled', async () => {
    const { container } = show(<PastSessions sessions={[session(-5000, 'completed'), session(-9000, 'cancelled', 's2')]} />);
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
