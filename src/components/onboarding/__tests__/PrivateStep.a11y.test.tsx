import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { PrivateStep } from '../PrivateStep';

describe('PrivateStep', () => {
  it('starts with nothing chosen and reports each answer', async () => {
    const onAdult = vi.fn();
    const onUnderstood = vi.fn();
    const { container } = render(<PrivateStep adult={null} onAdult={onAdult} understood={false} onUnderstood={onUnderstood} />);
    expect(screen.getByRole('heading', { name: 'Your space is private' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '18 or over' }));
    expect(onAdult).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('checkbox', { name: /not a crisis service/ }));
    expect(onUnderstood).toHaveBeenCalledExactlyOnceWith(true);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows human help to someone under 18', async () => {
    const { container } = render(<PrivateStep adult={false} onAdult={vi.fn()} understood={false} onUnderstood={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Under 18', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Theralink is for people aged 18 and over');
    expect(await axe(container)).toHaveNoViolations();
  });
});
