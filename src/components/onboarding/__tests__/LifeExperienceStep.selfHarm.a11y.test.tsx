import { describe, it, expect } from 'vitest';
import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { LifeExperienceMore, LifeExperienceStep } from '../LifeExperienceStep';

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

  it('offers help right under words that suggest danger, and keeps what was written', async () => {
    const More = () => {
      const [details, setDetails] = useState<Record<string, string>>({});
      return <MemoryRouter><LifeExperienceMore value={[{ group: 'daily_life_and_self', items: ['feel_overwhelmed', 'burnt_out'] }]} details={details} onDetailsChange={setDetails} /></MemoryRouter>;
    };
    const { container } = render(<More />);
    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: 'Work has been a lot' } });
    expect(screen.queryByRole('link', { name: /get help now/i })).toBeNull();
    fireEvent.change(box, { target: { value: 'I want to end my life' } });
    expect(screen.getByRole('link', { name: /get help now/i })).toHaveAttribute('href', '/get-help');
    expect(box).toHaveValue('I want to end my life');
    expect(await axe(container)).toHaveNoViolations();
    // Opening another box does not hide the help.
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(screen.getByRole('link', { name: /get help now/i })).toBeInTheDocument();
  });

  it('offers help while someone writes their own words, before and after adding them', () => {
    const Pick = () => {
      const [value, setValue] = useState([{ group: 'hidden_struggles' as const, items: ['alone_in_this'] }]);
      return <MemoryRouter><LifeExperienceStep value={value} onChange={(v) => setValue(v as typeof value)} /></MemoryRouter>;
    };
    render(<Pick />);
    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: 'I want to end my life' } });
    expect(screen.getAllByRole('link', { name: /get help now/i })).toHaveLength(1);
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box).toHaveValue('');
    expect(screen.getAllByRole('link', { name: /get help now/i })).toHaveLength(1);
  });
});
