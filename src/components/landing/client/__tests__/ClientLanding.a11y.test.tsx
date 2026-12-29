import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';
import { experienceFromLink } from '@/lib/lifeExperiences';
import { ClientLanding } from '../ClientLanding';

describe('ClientLanding', () => {
  it('leads with the headline and one clear action, with no axe violations', async () => {
    const onAudienceChange = vi.fn();
    const { container } = render(<ClientLanding onAudienceChange={onAudienceChange} />);
    expect(screen.getByRole('heading', { level: 1, name: /Mental wellbeing support, always within reach/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Start free' })[0]).toHaveAttribute('href', '/onboarding');
    expect(screen.getByRole('link', { name: 'Try it now, no account' })).toHaveAttribute('href', '/try');
    expect(screen.getByRole('button', { name: 'For me' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: 'For organisations' })).toHaveAttribute('href', '/organisations');
    expect(screen.getByRole('link', { name: /Need help now/ })).toHaveAttribute('href', '/get-help');
    fireEvent.click(screen.getByRole('button', { name: "I'm a therapist" }));
    expect(onAudienceChange).toHaveBeenCalledWith('therapist');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says what someone is feeling and what helps, then shows what is inside', () => {
    render(<ClientLanding onAudienceChange={vi.fn()} />);
    expect(screen.getByRole('heading', { name: "You've held it in long enough." })).toBeInTheDocument();
    expect(screen.getByText("I'm fine.")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "Tell us what's going on" })).toHaveAttribute('href', '/onboarding');
    expect(screen.getByRole('link', { name: 'Heartbreak' })).toHaveAttribute('href', '/moments/heartbreak');
    expect(screen.queryByRole('link', { name: 'Stress' })).toBeNull();
    expect(experienceFromLink('heartbreak')?.items).toEqual(['breakup_or_divorce']);
    const inside = document.getElementById('how-it-works')!;
    expect([...inside.querySelectorAll('li h3')].map((h) => h.textContent)).toEqual(["When it's too much", 'For today', 'With your therapist']);
    // The phones are pictures of the app, so nobody hears made-up steps or a made-up therapist.
    expect(inside.querySelectorAll('li')[1].querySelector('[aria-hidden="true"]')).toHaveTextContent('10 minutes outside');
  });
});
