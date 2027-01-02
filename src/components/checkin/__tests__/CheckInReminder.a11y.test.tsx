import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import '@/i18n';

const db = vi.hoisted(() => ({ on: false, fails: false, saved: [] as unknown[] }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/usePushNotifications', () => ({ usePushNotifications: () => ({ subscribe: () => Promise.resolve(false) }) }));
const failed = vi.hoisted(() => vi.fn());
vi.mock('@/lib/notifyChangeFailed', () => ({ notifyChangeFailed: failed }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ error: null, data: table === 'profiles' ? { reminder_time: '09:00:00' } : { checkin_reminder_enabled: db.on, push_daily_reminder: false } }) }) }),
      upsert: (row: unknown) => { db.saved.push(row); return Promise.resolve({ error: db.fails ? { message: 'down' } : null }); },
      update: (row: unknown) => { db.saved.push(row); return { eq: () => Promise.resolve({ error: null }) }; },
    }),
  },
}));
import { CheckInReminder } from '../CheckInReminder';

const show = (quiet = false) => render(<QueryClientProvider client={new QueryClient()}><CheckInReminder quiet={quiet} /></QueryClientProvider>);

describe('the daily check-in reminder', () => {
  beforeEach(() => { db.on = false; db.fails = false; db.saved = []; localStorage.clear(); failed.mockReset(); });

  it('saves the time that was picked, then says when it will come', async () => {
    const { container } = show();
    fireEvent.click(await screen.findByRole('button', { name: /^Morning/ }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /^Remind me at 8:00/ }));
    expect(await screen.findByText(/^Every day at 8:00/)).toBeInTheDocument();
    expect(db.saved).toEqual([expect.objectContaining({ checkin_reminder_enabled: true, push_daily_reminder: true }), expect.objectContaining({ reminder_time: '08:00', reminder_time_chosen: true })]);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('takes any other time, and a failure is said, never shown as on', async () => {
    db.fails = true;
    show();
    fireEvent.click(await screen.findByRole('button', { name: /^Another time/ }));
    fireEvent.change(screen.getByLabelText('Another time'), { target: { value: '21:15' } });
    fireEvent.click(screen.getByRole('button', { name: /^Remind me at 9:15/ }));
    await waitFor(() => expect(failed).toHaveBeenCalled());
    expect(screen.queryByText(/^Every day at/)).toBeNull();
  });
  it('"Not now" is not asked again for a while, and a check-in says nothing once it is on', async () => {
    const first = show();
    fireEvent.click(await screen.findByRole('button', { name: 'Not now' }));
    first.unmount();
    const second = show();
    await new Promise((done) => setTimeout(done, 30));
    expect(second.container).toBeEmptyDOMElement();
    db.on = true;
    const third = show(true);
    await new Promise((done) => setTimeout(done, 30));
    expect(third.container).toBeEmptyDOMElement();
  });
});
