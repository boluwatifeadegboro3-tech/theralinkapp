import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { act, fireEvent, render, screen } from '@/test/test-utils';
import { CheckInbox } from '../CheckInbox';

afterEach(() => vi.useRealTimers());

describe('the "Check your inbox" screen', () => {
  it('says where we are, offers help, and has no accessibility faults', async () => {
    const { container } = render(<CheckInbox address="ada@example.com" problem="Too many tries" onSendAgain={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Check your inbox' })).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('Too many tries');
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('sends again only after a minute, then waits again', async () => {
    vi.useFakeTimers();
    const send = vi.fn().mockResolvedValue(undefined);
    render(<CheckInbox address="ada@example.com" problem={null} onSendAgain={send} />);
    const button = screen.getByRole('button', { name: 'Send again' });
    expect(button).toBeDisabled();
    for (let i = 0; i < 60; i += 1) act(() => { vi.advanceTimersByTime(1000); });
    expect(button).toBeEnabled();
    await act(async () => { fireEvent.click(button); });
    expect(send).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
  });
});
