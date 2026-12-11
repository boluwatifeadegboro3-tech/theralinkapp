import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';
import { TherapistLanding } from '../TherapistLanding';

describe('TherapistLanding', () => {
  it('leads with the less-admin promise and one clear action, with no axe violations', async () => {
    const onAudienceChange = vi.fn();
    const { container } = render(<TherapistLanding onAudienceChange={onAudienceChange} />);
    expect(screen.getByRole('heading', { level: 1, name: /Know how their week went, before they sit down/ })).toBeInTheDocument();
    expect(screen.getByText(/Nothing extra for you to fill in/)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Create free account' })[0]).toHaveAttribute('href', '/auth?mode=signup');
    expect(screen.getByRole('button', { name: "I'm a therapist" })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'For me' }));
    expect(onAudienceChange).toHaveBeenCalledWith('client');
    expect(await axe(container)).toHaveNoViolations();
  });
});
