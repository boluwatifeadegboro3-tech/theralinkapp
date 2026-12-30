import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { MyCourses, type StartedCourse } from '../MyCourses';

const courses = [{ id: 't1', name: 'Anxiety basics' }, { id: 't2', name: 'Low mood' }, { id: 't3', name: 'Better sleep' }];
const row = (track_id: string): StartedCourse => ({ track_id, last_module_id: null, last_lesson_index: 0 });
const onCarryOn = vi.fn();
const show = (started: StartedCourse[], finished: string[] = []) => render(
  <MemoryRouter>
    <MyCourses courses={courses} started={started} onCarryOn={onCarryOn}
      nextLesson={(r) => (finished.includes(r.track_id) ? null : { number: 3, title: 'Facing a fear' })} />
  </MemoryRouter>,
);

describe('My courses', () => {
  beforeEach(() => onCarryOn.mockClear());

  it('shows the course to carry on with, its lesson, and the others, without percentages', async () => {
    const { container } = show([row('t1'), row('t3')]);
    expect(screen.getByText('Lesson 3: Facing a fear')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/%/);
    fireEvent.click(screen.getByRole('button', { name: 'Carry on' }));
    expect(onCarryOn).toHaveBeenCalledWith(row('t1'));
    fireEvent.click(screen.getByRole('button', { name: 'Better sleep' }));
    expect(onCarryOn).toHaveBeenLastCalledWith(row('t3'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('puts an unfinished course before one that is finished', () => {
    show([row('t1'), row('t3')], ['t1']);
    expect(screen.getByRole('heading', { name: 'Better sleep' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Anxiety basics\s*Finished/ })).toBeInTheDocument();
  });

  it('has nothing to carry on with when every course is finished', () => {
    show([row('t1')], ['t1']);
    expect(screen.queryByRole('button', { name: 'Carry on' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find another course' })).toBeInTheDocument();
  });

  it('offers courses to start when there are none', async () => {
    const { container } = show([]);
    expect(screen.getByRole('link', { name: 'Anxiety basics' })).toHaveAttribute('href', '/tracks?trackId=t1');
    expect(screen.getByRole('link', { name: 'All courses' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
