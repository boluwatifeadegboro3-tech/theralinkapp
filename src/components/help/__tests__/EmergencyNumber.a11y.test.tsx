import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import '@/i18n';
import type { LessonBlock } from '@/lib/lessonText';
import { mentionsEmergency } from '@/lib/emergencyWords';

const state = vi.hoisted(() => ({ profileCountry: null as string | null, suggestion: null as string | null }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: null, profile: { country: state.profileCountry } }) }));
vi.mock('@/config/crisisResources', async (original) => ({ ...(await original<object>()), suggestCountryCode: () => state.suggestion }));

import { EmergencyNumber } from '../EmergencyNumber';

const words: LessonBlock = { kind: 'paragraph', text: "If you're in danger now, call your local emergency number. If you cannot speak, some countries have a way to call silently." };

describe('the emergency number under a lesson', () => {
  beforeEach(() => { localStorage.clear(); state.profileCountry = null; state.suggestion = null; });

  it.each([['Nigeria', '112'], ['IN', '112'], ['US', '911'], ['GB', '999'], ['AU', '000']])('is the one for %s', async (country, number) => {
    state.profileCountry = country;
    const { container } = render(<EmergencyNumber block={words} />);
    expect(screen.getByRole('link', { name: new RegExp(`Call ${number}`) })).toHaveAttribute('href', `tel:${number}`);
    expect(!!screen.queryByText(/press 55/)).toBe(country === 'GB');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('follows the country someone chose before the one on their profile or device', async () => {
    localStorage.setItem('theralink_crisis_country', 'NZ');
    state.profileCountry = 'GB';
    state.suggestion = 'US';
    render(<EmergencyNumber block={words} />);
    expect(await screen.findByRole('link', { name: /Call 111.*New Zealand/ })).toBeInTheDocument();
  });

  it('never guesses a number: an unknown country leads to Get help', async () => {
    state.suggestion = 'BD';
    const { container } = render(<EmergencyNumber block={words} />);
    expect(screen.getByRole('link', { name: 'See crisis lines and emergency numbers' })).toHaveAttribute('href', '/get-help');
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows only where the words ask for it', () => {
    expect(mentionsEmergency(words)).toBe(true);
    expect(mentionsEmergency({ kind: 'paragraph', text: 'Rest when you can.' })).toBe(false);
  });
});
