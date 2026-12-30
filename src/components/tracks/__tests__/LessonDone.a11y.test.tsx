import { fireEvent, screen, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test/test-utils';
import { courseArea } from '@/config/courseAreas';
import { LessonDone } from '../LessonDone';

expect.extend(toHaveNoViolations);

const show = (onAnswer = vi.fn(() => Promise.resolve())) => {
  const fns = { onAnswer, onNext: vi.fn(), onStop: vi.fn(), onBack: vi.fn() };
  return { ...render(<LessonDone courseName="Sleep that comes more easily" number={1} nextNumber={2} {...fns} />), ...fns };
};

describe('After a lesson', () => {
  it('says it is done and leads on without an answer', async () => {
    const { container, onNext, onStop, onAnswer } = show();
    expect(screen.getByRole('heading', { level: 1, name: 'Lesson 1 is done' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Carry on with lesson 2' }));
    fireEvent.click(screen.getByRole('button', { name: "That's enough for today" }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(onAnswer).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers the exercises after a no, and saves one answer only', async () => {
    const { container, onAnswer } = show();
    const no = screen.getByRole('button', { name: 'No' });
    fireEvent.click(no);
    fireEvent.click(no);
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith('no');
    expect(no).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: 'Exercises for this course' })).toHaveAttribute('href', `/library?area=${courseArea('Sleep that comes more easily')}&part=exercises`);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says when an answer was not saved and lets it be given again', async () => {
    const onAnswer = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    const { container } = show(onAnswer);
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute('aria-pressed', 'false');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await waitFor(() => expect(onAnswer).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
