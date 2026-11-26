import { useCallback, useEffect, useRef, type FormEvent } from 'react';
import { TOOL_WORK_SAVED } from '@/lib/toolWorkSaved';

const TEXT_INPUT_TYPES = new Set(['', 'text', 'number', 'email', 'url', 'tel']);

function isTypedField(el: EventTarget | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has((el.getAttribute('type') ?? '').toLowerCase());
  return false;
}

/**
 * Tracks writing inside an area of the screen (for example an open Toolkit
 * exercise) without each exercise reporting its own state. Work counts as
 * unsaved while a field the person typed into is still on screen and not
 * empty; a successful save (TOOL_WORK_SAVED) or reset() clears it.
 */
export function useTypedWorkTracker() {
  const touched = useRef(new Set<HTMLInputElement | HTMLTextAreaElement>());

  const onInputCapture = useCallback((event: FormEvent<HTMLElement>) => {
    if (isTypedField(event.target)) touched.current.add(event.target);
  }, []);

  const reset = useCallback(() => touched.current.clear(), []);

  const hasUnsavedWork = useCallback(() => {
    for (const el of Array.from(touched.current)) {
      if (!el.isConnected) {
        touched.current.delete(el);
        continue;
      }
      if (el.value.trim()) return true;
    }
    return false;
  }, []);

  useEffect(() => {
    window.addEventListener(TOOL_WORK_SAVED, reset);
    return () => window.removeEventListener(TOOL_WORK_SAVED, reset);
  }, [reset]);

  return { onInputCapture, hasUnsavedWork, reset };
}
