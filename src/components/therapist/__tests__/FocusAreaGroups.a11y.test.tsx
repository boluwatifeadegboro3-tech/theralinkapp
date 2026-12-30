import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { FocusAreaGroups } from '../FocusAreaGroups';

function Form() {
  const [value, setValue] = useState<string[]>(['Anxiety', 'Stage fright']);
  return <FocusAreaGroups value={value} onChange={setValue} addPlaceholder="Add your own" />;
}

describe('FocusAreaGroups', () => {
  it('shows what is chosen on each row and opens one at a time', async () => {
    const { container } = render(<Form />);
    const mood = screen.getByRole('button', { name: 'Mood and worry Anxiety' });
    fireEvent.click(mood);
    fireEvent.click(screen.getByRole('button', { name: 'Burnout' }));
    expect(mood).toHaveAccessibleName('Mood and worry Anxiety, Burnout');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Trauma and loss' }));
    expect(screen.queryByRole('button', { name: 'Burnout' })).toBeNull();
  });

  it('keeps areas written in by hand, and adds and removes them', async () => {
    const { container } = render(<Form />);
    fireEvent.click(screen.getByRole('button', { name: 'Something else Stage fright' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Add your own' }), { target: { value: 'Tinnitus' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('button', { name: 'Tinnitus' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Stage fright' }));
    expect(screen.getByRole('button', { name: 'Something else Tinnitus' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
