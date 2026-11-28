export interface ProgrammePosition {
  userId: string;
  trackId: string;
  moduleId: string;
  lessonIndex: number;
}

export function programmeLessonIndex(moduleId: string, saved?: { last_module_id: string | null; last_lesson_index: number }, explicitIndex?: number): number {
  if (explicitIndex !== undefined) return explicitIndex;
  return saved?.last_module_id === moduleId ? saved.last_lesson_index : 0;
}

/** Await every write in order, including lazy database request builders. */
export function createProgrammePositionSaver(write: (position: ProgrammePosition) => PromiseLike<void>) {
  let pending: Promise<void> = Promise.resolve();
  return (position: ProgrammePosition): Promise<void> => {
    const snapshot = { ...position };
    const next = pending.then(async () => { await write(snapshot); });
    pending = next.catch(() => undefined);
    return next;
  };
}