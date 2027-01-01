import { createContext, useContext, useLayoutEffect } from 'react';

/**
 * What the Toolkit shows around an open exercise. An exercise that never says
 * keeps everything. intro: the photo header only. steps: nothing, so one
 * question has the screen. done: only what comes after (feedback, the read).
 */
export type ToolStage = 'intro' | 'steps' | 'done';

export interface ToolFrameValue {
  setStage: (stage: ToolStage | null) => void;
  /** Leave the exercise, the same as Back on its first page. */
  leave: () => void;
  /** Tells the Toolkit there are answers that are not saved yet. */
  setUnsaved: (unsaved: boolean) => void;
  /** When to use the open exercise, in the person's language. */
  whenToUse?: string;
  /** Set while someone goes through what was suggested for their needs: the way on, instead of Done. */
  next?: { label: string; go: () => void };
}

const NONE: ToolFrameValue = { setStage: () => {}, leave: () => {}, setUnsaved: () => {} };
export const ToolFrame = createContext<ToolFrameValue>(NONE);

export function useToolFrame(stage: ToolStage | null, unsaved = false) {
  const frame = useContext(ToolFrame);
  const { setStage, setUnsaved } = frame;
  useLayoutEffect(() => { setStage(stage); }, [stage, setStage]);
  useLayoutEffect(() => { setUnsaved(unsaved); }, [unsaved, setUnsaved]);
  useLayoutEffect(() => () => { setStage(null); setUnsaved(false); }, [setStage, setUnsaved]);
  return frame;
}
