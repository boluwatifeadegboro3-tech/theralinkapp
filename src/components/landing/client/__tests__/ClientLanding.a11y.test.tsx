import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';
import { ClientLanding } from '../ClientLanding';

describe('ClientLanding', () => {
  it('leads with the headline and one clear action, with no axe violations', async () => {
    const onAudienceChange = vi.fn();
    const { container } = render(<ClientLanding onAudienceChange={onAudienceChange} />);
    expect(screen.getByRole('heading', { level: 1, name: /Mental wellbeing support, always within reach/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Start free' })[0]).toHaveAttribute('href', '/onboarding');
    expect(screen.getByRole('link', { name: /Need help now/ })).toHaveAttribute('href', '/get-help');
    fireEvent.click(screen.getByRole('button', { name: "I'm a therapist" }));
    expect(onAudienceChange).toHaveBeenCalledWith('therapist');
    expect(await axe(container)).toHaveNoViolations();
  });
});
