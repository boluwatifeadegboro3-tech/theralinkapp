import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { vi } from 'vitest';
const pending = vi.hoisted(() => ({ on: false }));
vi.mock('@/hooks/useSharingPending', () => ({ useSharingPending: () => pending.on }));
import { SessionBriefView } from '../SessionBriefView';

const brief = {
  safety: ['Open flag: Tue 4 Mar: Hopeless wording'],
  week: 'A hard start at work; steadier from Thursday.',
  days: [
    { day: 'Tue 4 Mar', text: 'Froze when the manager asked for the update.', felt: ['anxious'], quiet: false },
    { day: 'Wed 5 Mar', text: 'Nothing shared.', felt: [], quiet: true },
  ],
  quotes: [{ text: 'I froze again', source: 'Check-in · Tue 4 Mar' }],
  goingOn: [{ tag: '4 of 6', text: 'Work pressure' }, { tag: 'New', text: 'Their sister came up' }],
  triggers: [{ tag: 'Tue 4 Mar', text: 'Asked for figures in front of the team, then froze.' }],
  patterns: [{ tag: '3 days', text: 'Checks work email late at night.' }],
  helping: [{ tag: 'Person', text: 'Telling their sister.' }],
  progress: [{ tag: 'Moving', text: 'Asked for more notice.', source: 'Your note · Mon 2 Mar' }],
  discuss: ['What made Tuesday possible'],
  mayNotSay: [{ tag: 'Hard to say', text: 'Sundays feel heavy and they do not know why.' }],
  bring: [{ from: 'them' as const, text: 'The argument with my sister' }],
  focus: 'The freeze with the manager.',
  questions: ['What happened just before you froze?'],
  earlier: ['Mon 17 Feb: agreed to tell her sister'],
  plan: ['Working on: speaking up in meetings'],
  basedOn: '6 check-ins since Mon 3 Mar.',
};

describe('SessionBriefView', () => {
  it("says when the client hasn't chosen what to share, and keeps the therapist's own notes and safety flags", () => {
    pending.on = true;
    render(<SessionBriefView brief={brief} clientId="u1" />);
    expect(screen.getByText("This client hasn't chosen what to share yet")).toBeInTheDocument();
    expect(screen.getByText('Mon 17 Feb: agreed to tell her sister')).toBeInTheDocument();
    expect(screen.getByText(/Open flag/)).toBeInTheDocument();
    pending.on = false;
  });

  it('shows every section with folds open and has no axe violations', async () => {
    const { container } = render(<SessionBriefView brief={brief} />);
    // Earlier notes and the plan are open from the start, so nothing is hidden before a session.
    expect(screen.getByRole('button', { name: /from your earlier notes/i })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /plan and goals/i })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Mon 17 Feb: agreed to tell her sister')).toBeInTheDocument();
    expect(screen.getByText(/Open flag/)).toBeInTheDocument();
    expect(screen.getByText(/steadier from Thursday/)).toBeInTheDocument();
    expect(screen.getByText(/Sundays feel heavy/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tue 4 Mar' })).toBeInTheDocument();
    for (const name of ['Quick overview', 'Triggers', 'Patterns', 'What is helping', 'Progress since last session']) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByText('Your note · Mon 2 Mar')).toBeInTheDocument();
    expect(screen.getByText('What made Tuesday possible')).toBeInTheDocument();
    expect(screen.getByText('anxious')).toBeInTheDocument();
    expect(screen.getByText('Nothing shared')).toBeInTheDocument();
    expect(screen.queryByText(/\/5/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
