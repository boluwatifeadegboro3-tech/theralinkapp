import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn().mockResolvedValue({ data: null, error: new Error('offline') }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));

import { MakeOwnMoment, MomentMatches } from '@/components/moments/MakeOwnMoment';

describe('Make your own Moment entry points', () => {
  it('button and tile open the writing page and have no axe violations', async () => {
    const { container } = render(<div><MakeOwnMoment variant="button" /><MakeOwnMoment variant="tile" /></div>);
    const links = screen.getAllByRole('link', { name: /make your own/i });
    expect(links).toHaveLength(2);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/moments/custom'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('suggests Moments that already fit while typing', async () => {
    const { container } = render(<MomentMatches about="my girlfriend dumped me" />);
    expect(screen.getByText(/already a moment for this/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /after a breakup/i })).toHaveAttribute('href', '/moments/heartbreak?from=moment_finder');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('points to human help instead of Moments for crisis words', async () => {
    const { container } = render(<MomentMatches about="I want to kill myself" />);
    expect(screen.getByRole('link', { name: /get help now/i })).toHaveAttribute('href', '/get-help');
    expect(screen.queryByText(/already a moment for this/i)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
