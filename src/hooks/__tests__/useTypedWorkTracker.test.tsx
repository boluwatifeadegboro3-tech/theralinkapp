import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { useTypedWorkTracker } from '../useTypedWorkTracker';
import { markToolWorkSaved } from '@/lib/toolWorkSaved';

let api: ReturnType<typeof useTypedWorkTracker>;

function Harness({ showField = true }: { showField?: boolean }) {
  // eslint-disable-next-line react-hooks/globals -- test harness exposes the hook's API to assertions outside the component
  api = useTypedWorkTracker();
  return (
    <div onInputCapture={api.onInputCapture}>
      {showField && <textarea aria-label="Answer" defaultValue="" />}
      <input aria-label="Level" type="range" defaultValue="5" />
    </div>
  );
}

describe('useTypedWorkTracker (Toolkit leave-without-saving warning)', () => {
  it('counts typed text as unsaved work', () => {
    render(<Harness />);
    expect(api.hasUnsavedWork()).toBe(false);
    fireEvent.input(screen.getByLabelText('Answer'), { target: { value: 'I felt tense' } });
    expect(api.hasUnsavedWork()).toBe(true);
  });

  it('stops warning once the exercise saves', () => {
    render(<Harness />);
    fireEvent.input(screen.getByLabelText('Answer'), { target: { value: 'I felt tense' } });
    act(() => markToolWorkSaved());
    expect(api.hasUnsavedWork()).toBe(false);
  });

  it('ignores a field the person cleared and sliders', () => {
    render(<Harness />);
    fireEvent.input(screen.getByLabelText('Level'), { target: { value: '8' } });
    fireEvent.input(screen.getByLabelText('Answer'), { target: { value: 'x' } });
    fireEvent.input(screen.getByLabelText('Answer'), { target: { value: '   ' } });
    expect(api.hasUnsavedWork()).toBe(false);
  });

  it('forgets fields that are no longer on screen', () => {
    const { rerender } = render(<Harness />);
    fireEvent.input(screen.getByLabelText('Answer'), { target: { value: 'kept?' } });
    rerender(<Harness showField={false} />);
    expect(api.hasUnsavedWork()).toBe(false);
  });
});
