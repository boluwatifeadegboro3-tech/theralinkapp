import { describe, it, expect, vi, afterEach } from 'vitest';
import { axe } from 'jest-axe';
import { act, render, screen, fireEvent } from '@/test/test-utils';
import '@/i18n';

vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
import EmergencyCalm from '../EmergencyCalm';

afterEach(() => { vi.useRealTimers(); });

describe('EmergencyCalm', () => {
  it('starts breathing with a pause button, exercise switch and crisis link, with no violations', async () => {
    const { container } = render(<EmergencyCalm />, { initialEntries: ['/emergency-calm'] });
    expect(screen.getByText('Breathe in')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Breathe' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('grounding moves on only when Next is tapped, then asks how they feel', async () => {
    const { container } = render(<EmergencyCalm />, { initialEntries: ['/emergency-calm?start=grounding'] });
    expect(screen.getByText(/Step 1 of 5/)).toBeInTheDocument();
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(await screen.findByRole('heading', { name: 'How do you feel now?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /I'm not safe/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /About the same/ }));
    expect(screen.getByText('Breathe in')).toBeInTheDocument();
  });

  it('pausing stops breathing from moving on', () => {
    vi.useFakeTimers();
    render(<EmergencyCalm />, { initialEntries: ['/emergency-calm'] });
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => { vi.advanceTimersByTime(10000); });
    expect(screen.getByText('Breathe in')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    act(() => { vi.advanceTimersByTime(4100); });
    expect(screen.getByText('Breathe out')).toBeInTheDocument();
  });
});
