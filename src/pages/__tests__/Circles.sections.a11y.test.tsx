import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { CommunityRulesCard } from '@/components/circles/CommunityRulesCard';

describe('Community rules row', () => {
  it('opens to show every rule and has no axe violations when open', async () => {
    const { container } = render(<CommunityRulesCard />);
    expect(screen.getByText(/rules every member agrees to/)).toBeInTheDocument();
    container.querySelector('details')!.setAttribute('open', '');
    expect(screen.getByText(/Be respectful/i)).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });
});
