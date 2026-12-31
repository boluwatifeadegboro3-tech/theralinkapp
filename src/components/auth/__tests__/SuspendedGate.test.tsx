import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';
import { SuspendedGate } from '../SuspendedGate';

const show = (props: Partial<Parameters<typeof SuspendedGate>[0]> = {}) => {
  const on = { onSignOut: vi.fn(), onWriteToUs: vi.fn(), onGetHelp: vi.fn() };
  return { ...on, ...render(<SuspendedGate isBanned reason={null} suspendedUntil={null} {...on} {...props} />) };
};

describe('SuspendedGate', () => {
  it('says a closed account is closed, why, and never when it opens again', () => {
    show({ reason: 'Repeated harassment', suspendedUntil: '2027-01-09T09:00:00Z' });
    expect(screen.getByRole('heading', { name: 'Your account is closed' })).toBeInTheDocument();
    expect(screen.getByText('Repeated harassment')).toBeInTheDocument();
    expect(screen.queryByText(/come back/)).not.toBeInTheDocument();
  });
  it('says when a paused account can be used again', () => {
    show({ isBanned: false, suspendedUntil: '2027-01-09T09:00:00Z' });
    expect(screen.getByRole('heading', { name: 'Your account is paused' })).toBeInTheDocument();
    expect(screen.getByText(/come back after this time: 9 January/)).toBeInTheDocument();
  });
  it('always leaves a way to a person', () => {
    const on = show();
    fireEvent.click(screen.getByRole('button', { name: 'Write to us' }));
    fireEvent.click(screen.getByRole('button', { name: 'Need help now? Get urgent support' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(on.onWriteToUs).toHaveBeenCalledTimes(1);
    expect(on.onGetHelp).toHaveBeenCalledTimes(1);
    expect(on.onSignOut).toHaveBeenCalledTimes(1);
  });
  it('has no axe violations', async () => {
    const { container } = show({ reason: 'Repeated harassment' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
