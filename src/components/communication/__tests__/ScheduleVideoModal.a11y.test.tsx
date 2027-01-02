import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import '@/i18n';
import { ScheduleVideoModal } from '../ScheduleVideoModal';

const choice = vi.hoisted(() => ({ fee: { amount: 0, currency: 'gbp', chargeable: false } as { amount: number; currency: string; chargeable: boolean } | null }));
const createSession = vi.fn().mockResolvedValue({});
vi.mock('@/hooks/useVideoSessions', () => ({ useVideoSessions: () => ({ createSession }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 't1' } }) }));
vi.mock('@/hooks/useSavedSessionFee', () => ({ useSavedSessionFee: () => ({ fee: choice.fee, loading: false, failed: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));

describe('ScheduleVideoModal', () => {
  it('blocks booking when the therapist has not chosen a fee or free sessions', () => {
    choice.fee = null;
    try {
      render(<ScheduleVideoModal open onOpenChange={vi.fn()} therapistClientId="tc1" clientName="Jordan" />);
      expect(screen.getByRole('button', { name: 'Ask about fees' })).toBeDisabled();
    } finally { choice.fee = { amount: 0, currency: 'gbp', chargeable: false }; }
  });
  it('books explicitly free sessions by tapping a day, a time and a length, with no axe violations', async () => {
    render(<ScheduleVideoModal open onOpenChange={vi.fn()} therapistClientId="tc1" clientName="Jordan" />);
    expect(screen.getByRole('button', { name: 'Choose a day' })).toBeDisabled();
    const dayButtons = screen.getByRole('group', { name: 'Day' }).querySelectorAll('button');
    fireEvent.click(dayButtons[1]);
    fireEvent.click(screen.getByRole('button', { name: '14:00' }));
    fireEvent.click(screen.getByRole('button', { name: /^50\s*min/ }));
    expect(screen.getByRole('status')).toHaveTextContent('14:00–14:50');
    expect(await axe(document.body)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Book session' }));
    await vi.waitFor(() => expect(createSession).toHaveBeenCalledWith(expect.objectContaining({ therapistClientId: 'tc1', durationMinutes: 50 })));
  });
});
