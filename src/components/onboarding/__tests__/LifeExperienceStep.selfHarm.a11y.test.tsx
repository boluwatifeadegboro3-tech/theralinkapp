import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { LifeExperienceStep } from '../LifeExperienceStep';

describe('LifeExperienceStep self-harm help line', () => {
  it('offers human help once self-harm is picked, with no axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <LifeExperienceStep value={[{ group: 'habits_and_coping', items: ['hurt_myself_when_too_much'] }]} onChange={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /get help now/i })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows no help line when it is not picked', () => {
    render(
      <MemoryRouter>
        <LifeExperienceStep value={[{ group: 'anxiety_and_fear', items: ['panic_attacks'] }]} onChange={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('link', { name: /get help now/i })).toBeNull();
  });
});
