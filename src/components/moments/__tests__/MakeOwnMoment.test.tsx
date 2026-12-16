import { describe, expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { MakeOwnMoment } from '@/components/moments/MakeOwnMoment';

describe('Make your own Moment entry points', () => {
  it('panel and tile have no axe violations', async () => {
    const { container } = render(<div><MakeOwnMoment variant="panel" /><MakeOwnMoment variant="tile" /></div>);
    expect(screen.getByRole('button', { name: /make my steps/i })).toBeDisabled();
    expect(screen.getByRole('link', { name: /make your own/i })).toHaveAttribute('href', '/moments/custom');
    expect(await axe(container)).toHaveNoViolations();
  });
});
