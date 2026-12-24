import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { TopicPicker } from '../TopicPicker';

describe('TopicPicker', () => {
  it('marks the chosen topic and picks another, with no axe violations', async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <TopicPicker label="Pick a topic" selected="a" onSelect={onSelect} items={[{ id: 'a', label: 'Anxious', image: '/a.webp' }, { id: 'b', label: 'Sleep', image: '/b.webp' }]} />,
    );
    expect(screen.getByRole('button', { name: 'Anxious' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Sleep' }));
    expect(onSelect).toHaveBeenCalledWith('b');
    expect(await axe(container)).toHaveNoViolations();
  });
});
