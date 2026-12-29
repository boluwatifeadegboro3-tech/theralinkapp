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
});
