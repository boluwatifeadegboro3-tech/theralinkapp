import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { HorizontalScroll } from '../horizontal-scroll';
import { Button } from '../button';

describe('horizontal scroll accessibility', () => {
  it('keeps content and keyboard access available with real controls', async () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    const { container } = render(<HorizontalScroll label="Recent reads"><Button>First read</Button><Button>Second read</Button></HorizontalScroll>);
    expect(screen.getByRole('region', { name: 'Recent reads' })).toHaveAttribute('tabindex', '0');
    expect(await axe(container)).toHaveNoViolations();
    vi.unstubAllGlobals();
  });
});