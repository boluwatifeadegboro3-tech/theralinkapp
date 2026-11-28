import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';
import { PersonalizedRecommendationsCard } from '@/components/dashboard/PersonalizedRecommendationsCard';

vi.mock('@/hooks/usePersonalRecommendations', () => ({
  usePersonalRecommendations: () => ({
    isLoading: false,
    data: [{
      id: 'real-helpful-action',
      title: 'Grounding',
      reason: 'You marked this helpful on 20/11/2026.',
      to: '/moments/ground',
      kind: 'again',
    }],
  }),
}));

describe('PersonalizedRecommendationsCard accessibility', () => {
  it('has no axe violations with a real recommendation and its evidence shown', async () => {
    const { container } = render(<PersonalizedRecommendationsCard />);
    expect(screen.queryByText('You marked this helpful on 20/11/2026.')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /picked for you/i }));
    expect(screen.getByText('You marked this helpful on 20/11/2026.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
