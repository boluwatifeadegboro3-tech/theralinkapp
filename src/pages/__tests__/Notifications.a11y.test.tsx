import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import Notifications from '../Notifications';

const iso = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
vi.mock('@/hooks/useNotifications', () => ({
  useNotifications: () => ({
    isLoading: false,
    markRead: vi.fn(),
    markAllRead: vi.fn(),
    dismiss: vi.fn(),
    notifications: [
      { id: 'n1', kind: 'therapist_message', title: 'New message from Dr Mensah', body: 'See you Thursday.', created_at: iso(2), read_at: null, route: null },
      { id: 'n2', kind: 'video_session_booked', title: 'Session tomorrow at 15:00', body: 'Video', created_at: iso(5), read_at: null, route: null },
      { id: 'n3', kind: 'new_assignment', title: 'New practice from your therapist', body: 'Worry time', created_at: iso(40), read_at: iso(30), route: null },
    ],
  }),
}));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ userRole: 'client' }) }));
vi.mock('@/hooks/useSmartBack', () => ({ useSmartBack: () => ({ goBack: vi.fn() }) }));

describe('Notifications', () => {
  it('groups notifications, shows actions on unread ones, and has no violations', async () => {
    const { container } = render(<MemoryRouter><Notifications /></MemoryRouter>);
    expect(screen.getByText('2 new')).toBeInTheDocument();
    expect(screen.getByText('Reply')).toBeInTheDocument();
    expect(screen.getByText('View session')).toBeInTheDocument();
    expect(screen.queryByText('Start')).not.toBeInTheDocument();
    expect(screen.getByText('2h ago')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
