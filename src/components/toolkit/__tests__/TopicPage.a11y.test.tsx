import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { fireEvent, render, screen } from '@/test/test-utils';
import { FocusTopicPicker } from '../FocusTopicPicker';
import { TopicPage } from '../TopicPage';

const items = [{ id: 'a', label: 'Anxious', image: '/a.webp' }, { id: 'b', label: 'Sleep', image: '/b.webp' }, { id: 'c', label: 'Work and study', image: '/c.webp' }];
const rows = Array.from({ length: 9 }, (_, i) => ({ id: `r${i}`, title: `Exercise ${i + 1}`, time: '5 min' }));

function Topics({ focus, onSelect }: { focus: string[]; onSelect: (id: string) => void }) {
  const [all, setAll] = useState(false);
  return <FocusTopicPicker items={items} focusTopics={focus} showAll={all} onShowAll={setAll} onSelect={onSelect} />;
}
function Page({ onOpen }: { onOpen: (id: string) => void }) {
  const [all, setAll] = useState(false);
  return <TopicPage image="/a.webp" title="Sleep" subtitle="Settle for the night" note="Not a diagnosis." backLabel="Back" onBack={() => {}} rows={rows} onOpen={onOpen} showAll={all} onShowAll={() => setAll(true)} />;
}

describe('Toolkit topics', () => {
  it('shows the topics for someone\'s focus first, the rest on request, without violations', async () => {
    const onSelect = vi.fn();
    const { container } = render(<Topics focus={['b']} onSelect={onSelect} />);
    expect(screen.queryByRole('button', { name: 'Anxious' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Sleep' }));
    expect(onSelect).toHaveBeenCalledWith('b');
    fireEvent.click(screen.getByRole('button', { name: 'All topics' }));
    expect(screen.getByRole('button', { name: 'Anxious' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows every topic when no focus is chosen', () => {
    render(<Topics focus={[]} onSelect={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('opens a topic on six names, then all of them, and keeps the keyboard in place', async () => {
    const onOpen = vi.fn();
    const { container } = render(<Page onOpen={onOpen} />);
    expect(screen.getByText('Not a diagnosis.')).toBeInTheDocument();
    expect(screen.queryByText('Exercise 7')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /see all 9/i }));
    expect(screen.getByRole('button', { name: /exercise 7/i })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: /exercise 9/i }));
    expect(onOpen).toHaveBeenCalledWith('r8');
    expect(await axe(container)).toHaveNoViolations();
  });
});
