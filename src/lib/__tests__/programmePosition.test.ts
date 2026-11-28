import { describe, expect, it, vi } from 'vitest';
import { createProgrammePositionSaver, programmeLessonIndex, type ProgrammePosition } from '../programmePosition';

const position: ProgrammePosition = { userId: 'client-a', trackId: 'course-a', moduleId: 'module-a', lessonIndex: 0 };

describe('programme position saving', () => {
  it('opens the exact saved page for the same module, but starts a new module at page 1', () => {
    const saved = { last_module_id: 'module-a', last_lesson_index: 2 };
    expect(programmeLessonIndex('module-a', saved)).toBe(2);
    expect(programmeLessonIndex('module-b', saved)).toBe(0);
    expect(programmeLessonIndex('module-a', saved, 0)).toBe(0);
  });
  it('awaits lazy requests and records the exact second page as index 1', async () => {
    const saved: ProgrammePosition[] = [];
    const save = createProgrammePositionSaver(p => ({ then: resolve => Promise.resolve().then(() => { saved.push(p); return resolve?.(); }) } as PromiseLike<void>));
    await save({ ...position, lessonIndex: 1 });
    expect(saved).toEqual([{ ...position, lessonIndex: 1 }]);
  });

  it('serialises rapid next/previous writes so an older response cannot overwrite the latest position', async () => {
    let release: (() => void) | undefined;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const saved: number[] = [];
    const write = vi.fn(async (p: ProgrammePosition) => {
      if (p.lessonIndex === 1) await gate;
      saved.push(p.lessonIndex);
    });
    const save = createProgrammePositionSaver(write);
    const first = save({ ...position, lessonIndex: 1 });
    const second = save({ ...position, lessonIndex: 2 });
    await Promise.resolve();
    expect(write).toHaveBeenCalledTimes(1);
    release?.();
    await Promise.all([first, second]);
    expect(saved).toEqual([1, 2]);
  });

  it('preserves identity snapshots and allows a later save after a rejected request', async () => {
    const write = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(undefined);
    const save = createProgrammePositionSaver(write);
    const original = { ...position };
    const first = save(original);
    original.userId = 'different-client';
    await expect(first).rejects.toThrow('Offline');
    await save({ ...position, lessonIndex: 2 });
    expect(write.mock.calls[0][0].userId).toBe('client-a');
    expect(write.mock.calls[1][0]).toEqual({ ...position, lessonIndex: 2 });
  });
});