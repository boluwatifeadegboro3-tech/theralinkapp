import { describe, expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { FirstStep } from '@/components/onboarding/FirstStep';
import { MOMENT_GROUPS } from '@/config/momentGroups';
import { firstStepFor } from '@/lib/firstStep';
import { LIFE_EXPERIENCE_GROUPS, type UserLifeExperience } from '@/lib/lifeExperiences';

const busyMind: UserLifeExperience[] = [{ group: 'daily_life_and_self', items: ['mind_wont_switch_off'] }];

describe('Your first step', () => {
  it('gives every choice a Moment that exists', () => {
    const routes = MOMENT_GROUPS.flatMap((g) => g.items.map((i) => i.to));
    for (const group of LIFE_EXPERIENCE_GROUPS) {
      for (const { id } of group.items) {
        expect(routes, id).toContain(firstStepFor([{ group: group.id, items: [id] }])?.step.to);
      }
    }
    expect(firstStepFor([{ group: 'hidden_struggles', items: ['custom:my exams'] }])?.step.to).toBe('/moments/overwhelmed');
  });

  it('shows one step that comes back to sign-up, keeping where they were heading', async () => {
    const { container } = render(<FirstStep name="Ada" value={busyMind} needsHelp={false} />, { initialEntries: ['/onboarding?next=%2Ffind-support'] });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Ada, here is your first step');
    expect(screen.getByRole('link', { name: 'Try it now' })).toHaveAttribute('href', `/moments/overthinking?returnTo=${encodeURIComponent('/onboarding?next=%2Ffind-support')}`);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows human help and no exercise when someone may be in danger', async () => {
    const { container } = render(<FirstStep name="Ada" value={busyMind} needsHelp />);
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(screen.queryByRole('link', { name: 'Try it now' })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
