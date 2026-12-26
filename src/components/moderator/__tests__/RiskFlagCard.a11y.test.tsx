import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { RiskFlagCard } from '../RiskFlagCard';

const flag = { id: 'f1', user_id: 'user-0001', reason: 'Crisis language in message', resolved: false, created_at: '2026-12-20T10:00:00Z' };
const actions = { resolvingFlagId: null, resolveNotes: '', loading: false, onResolve: vi.fn(), onSetResolvingId: vi.fn(), onSetResolveNotes: vi.fn() };

describe('RiskFlagCard', () => {
  it('lets a moderator close a flag when nobody else looks after the person', async () => {
    const { container } = render(<RiskFlagCard flag={flag} {...actions} />);
    expect(screen.getByRole('button', { name: 'Resolve' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('leaves the flag to the therapist when the person has one', async () => {
    const { container } = render(<RiskFlagCard flag={{ ...flag, has_therapist: true }} {...actions} />);
    expect(screen.queryByRole('button', { name: 'Resolve' })).toBeNull();
    expect(screen.getByText('Their therapist looks after this one.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
