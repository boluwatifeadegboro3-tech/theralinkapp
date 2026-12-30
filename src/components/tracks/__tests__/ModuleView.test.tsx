import { beforeEach, describe, it, expect, vi } from 'vitest';
import { axe, toHaveNoViolations } from 'jest-axe';
import { screen, fireEvent, render, waitFor } from '@/test/test-utils';
import { ModuleView } from '../ModuleView';

expect.extend(toHaveNoViolations);
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }), toast: vi.fn() }));

const track = { id: 'c1', name: 'Parenting', description: '', icon: '' };
const content = JSON.stringify({
  lessons: [
    { number: 1, title: 'They are meant to change', content: 'First words.', exercise: { name: 'What is changing?', purpose: 'See the growing.', instructions: ['Write one thing.', 'Tell them.'] } },
    { number: 2, title: 'Still yours', content: ['Second words.', 'More words.'] },
  ],
  references: [{ citation: 'A checked book', url: 'https://example.org/book' }],
});
const lesson = { id: 'm1', track_id: 'c1', title: 'A child becoming someone', order_index: 0, status: 'published', content_text: content, exercise_text: '' };
const all = [lesson, { ...lesson, id: 'm2', title: 'Talking' }];

const show = (over: Partial<React.ComponentProps<typeof ModuleView>> = {}) => {
  const fns = { onBack: vi.fn(), onComplete: vi.fn(), onBookmarkToggle: vi.fn(), onLessonIndexChange: vi.fn() };
  const view = render(<ModuleView track={track} module={lesson} trackModules={all} helpfulActions={[]} bookmarkedModules={new Set()} isCompleted={false} {...fns} {...over} />);
  return { ...view, ...fns };
};

describe('A lesson', () => {
  beforeEach(() => { localStorage.clear(); window.scrollTo = vi.fn() as never; });

  it('shows one page with its place in the course', () => {
    show();
    expect(screen.getByRole('heading', { level: 1, name: 'They are meant to change' })).toBeInTheDocument();
    expect(screen.getByText('Lesson 1 of 2 · A child becoming someone')).toBeInTheDocument();
    expect(screen.getByText('First words.')).toBeInTheDocument();
    expect(screen.queryByText('Second words.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Finish lesson' })).not.toBeInTheDocument();
  });

  it('goes on, saves the place, moves the focus to the title, and finishes on the last page', async () => {
    const { onLessonIndexChange, onComplete } = show();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Second words.')).toBeInTheDocument();
    expect(onLessonIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Still yours' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Finish lesson' }));
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('First words.')).toBeInTheDocument();
  });

  it('does not finish twice while the first is being saved', () => {
    const onComplete = vi.fn(() => new Promise<void>(() => {}));
    show({ onComplete, initialLessonIndex: 1 });
    const button = screen.getByRole('button', { name: 'Finish lesson' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('opens on the saved page, never past the last one', () => {
    show({ initialLessonIndex: 9 });
    expect(screen.getByText('Second words.')).toBeInTheDocument();
  });

  it('keeps the exercise folded until it is wanted, with no violations open', async () => {
    const { container } = show();
    expect(screen.queryByRole('checkbox', { name: 'Write one thing.' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /What is changing\?/ }));
    expect(screen.getByRole('checkbox', { name: 'Write one thing.' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the sources on the last page only', async () => {
    const { container } = show({ initialLessonIndex: 1 });
    expect(screen.getByRole('link', { name: 'A checked book', hidden: true })).toHaveAttribute('href', 'https://example.org/book');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(screen.queryByText('Sources')).not.toBeInTheDocument();
  });

  it('leads back to the course when the lesson was already finished', () => {
    const { onBack } = show({ isCompleted: true, initialLessonIndex: 1 });
    fireEvent.click(screen.getByRole('button', { name: 'Back to Parenting' }));
    expect(onBack).toHaveBeenCalled();
  });

  it('shows an older lesson as one page with its action', () => {
    show({ module: { ...lesson, content_text: 'Worry is a natural response.', minimum_viable_action: 'Name one worry.', low_energy_option: 'Just notice it.' } });
    expect(screen.getByRole('heading', { level: 1, name: 'A child becoming someone' })).toBeInTheDocument();
    expect(screen.getByText('Lesson 1 of 2')).toBeInTheDocument();
    expect(screen.getByText('Name one worry.')).toBeInTheDocument();
    expect(screen.getByText(/Just notice it/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Finish lesson' })).toBeInTheDocument();
  });

  it('never shows raw stored data', () => {
    show({ module: { ...lesson, content_text: '{"lessons": [{"content": "Some readable words that were kept."' } });
    expect(screen.getByText('Some readable words that were kept.')).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('{"');
  });

  it('reminds people what helped them earlier in the course', () => {
    show({ helpfulActions: ['A short walk'] });
    expect(screen.getByText('A short walk')).toBeInTheDocument();
  });
});
