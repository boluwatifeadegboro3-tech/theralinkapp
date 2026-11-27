import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import QuickMomentCapture from '@/pages/QuickMomentCapture';

const { insertMock } = vi.hoisted(() => ({ insertMock: vi.fn().mockResolvedValue({ error: null }) }));

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'user-1' }, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert: insertMock }) } }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/lib/memory', () => ({ rememberFromText: vi.fn() }));
vi.mock('@/lib/intelligence', () => ({ triggerIntelligenceUpdate: vi.fn() }));

 describe('QuickMomentCapture', () => {
  it('has no axe violations with a capture type and mood selected', async () => {
    const { container } = render(<QuickMomentCapture />);
    fireEvent.click(screen.getByRole('button', { name: /something i'm proud of/i }));
    fireEvent.change(screen.getByLabelText(/what did you do, handle/i), { target: { value: 'I asked for help when I needed it.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Mood 8 out of 10' }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('saves the selected capture type and mood as a private Moment', async () => {
    render(<QuickMomentCapture />);
    fireEvent.click(screen.getByRole('button', { name: /something i'm proud of/i }));
    fireEvent.change(screen.getByLabelText(/what did you do, handle/i), { target: { value: 'I asked for help when I needed it.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Mood 8 out of 10' }));
    fireEvent.click(screen.getByRole('button', { name: /save to moments/i }));
    await waitFor(() => expect(insertMock).toHaveBeenCalledWith(expect.objectContaining({
      user_id: 'user-1',
      entry_type: 'moment',
      mode: 'moment',
      moment_type: 'quick_proud',
      mood_int: 8,
      reflection_text: 'I asked for help when I needed it.',
    })));
  });
});
