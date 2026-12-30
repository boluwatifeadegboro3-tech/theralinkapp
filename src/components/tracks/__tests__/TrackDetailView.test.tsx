import { describe, it, expect, vi } from 'vitest';
import { axe, toHaveNoViolations } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';
import { TrackDetailView } from '../TrackDetailView';

expect.extend(toHaveNoViolations);

const track = { id: 'c1', name: 'Anxiety Basics', description: 'About worry.', icon: 'brain', track_outcome_statement: 'You will know what sets your worry off.' };
const modules = ['What worry does', 'In your body', 'One small thing'].map((title, i) => ({
  id: `m${i + 1}`, track_id: 'c1', title, order_index: i, status: 'published', content_text: '', exercise_text: '',
}));

const show = (over: Partial<React.ComponentProps<typeof TrackDetailView>> = {}, done: string[] = []) => {
  const onStartModule = vi.fn();
  const view = render(
    <TrackDetailView track={track} photo="/a.webp" modules={modules} trackProgress={null} lastModuleId={null}
      isModuleCompleted={(id) => done.includes(id)} onStartModule={onStartModule} {...over} />,
  );
  return { ...view, onStartModule };
};

describe('A course page', () => {
  it('says what the course gives and starts at the first lesson', () => {
    const { onStartModule } = show();
    expect(screen.getByRole('heading', { level: 1, name: 'Anxiety Basics' })).toBeInTheDocument();
    expect(screen.getByText('Short lessons: 3')).toBeInTheDocument();
    expect(screen.getByText('You will know what sets your worry off.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(onStartModule).toHaveBeenCalledWith(modules[0]);
  });

  it('carries on at the first lesson that is not done, and drops the introduction', () => {
    const { onStartModule } = show({}, ['m1']);
    expect(screen.getByText('Lessons done: 1 of 3')).toBeInTheDocument();
    expect(screen.queryByText('You will know what sets your worry off.')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Completed' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Carry on with lesson 2' }));
    expect(onStartModule).toHaveBeenCalledWith(modules[1]);
  });

  it('carries on with the lesson left open, but not once it is finished', () => {
    show({ lastModuleId: 'm3' });
    expect(screen.getByRole('button', { name: 'Carry on with lesson 3' })).toBeInTheDocument();
  });

  it('moves past the last opened lesson when it is done', () => {
    show({ lastModuleId: 'm1' }, ['m1']);
    expect(screen.getByRole('button', { name: 'Carry on with lesson 2' })).toBeInTheDocument();
  });

  it('starts again from the first page when every lesson is done', () => {
    const { onStartModule } = show({ lastModuleId: 'm3' }, ['m1', 'm2', 'm3']);
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    expect(onStartModule).toHaveBeenCalledWith(modules[0], 0);
  });

  it('opens any lesson from the list', () => {
    const { onStartModule } = show();
    fireEvent.click(screen.getByRole('button', { name: /One small thing/ }));
    expect(onStartModule).toHaveBeenCalledWith(modules[2]);
  });

  it('sends people to the exercises of the course’s own topic', () => {
    show();
    expect(screen.getByRole('link', { name: 'Exercises for this course' })).toHaveAttribute('href', '/library?area=anxiety-fear&part=exercises');
  });

  it.each(['Low Mood & Depression', 'Recovering from self-harm', 'After suicide loss'])('shows the way to a person on %s', (name) => {
    show({ track: { ...track, name } });
    expect(screen.getByRole('link', { name: 'Get Help Now' })).toHaveAttribute('href', '/get-help');
  });

  it('says that stopping some substances needs a doctor', () => {
    show({ track: { ...track, name: 'Addiction recovery' } });
    expect(screen.getByText(/medical supervision for safe withdrawal/)).toBeInTheDocument();
  });

  it('says it is self-help and has no accessibility violations', async () => {
    const { container } = show({}, ['m1']);
    expect(screen.getByText('This is self-help, not therapy or medical care.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
