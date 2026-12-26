import { useCallback, useEffect, useRef, useState } from 'react';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { hasContent, saveSafetyRecord, trackSafetySave, type SafetyContent, type SafetyKind } from '@/lib/therapistSafety';

export interface DraftStart { id: string; kind: SafetyKind; content: SafetyContent; reviewOn: string | null; stored: boolean }

/**
 * Saves a safety record as it is written. Saves run one after another, so an
 * older version can never land on top of a newer one, and whatever is typed is
 * sent when the screen closes. Nothing is stored until something is answered.
 */
export function useSafetyDraft(start: DraftStart, connectionId: string, clientLabel: string) {
  const [content, setContent] = useState<SafetyContent>(start.content);
  const [reviewOn, setReviewOnState] = useState<string | null>(start.reviewOn);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>(start.stored ? 'saved' : 'idle');
  const [finishing, setFinishing] = useState(false);
  const latest = useRef({ content: start.content, reviewOn: start.reviewOn });
  const unsent = useRef(false);
  const stored = useRef(start.stored);
  const closed = useRef(false);
  const warned = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const send = useCallback((finish = false): Promise<string | null> => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const run = queue.current.then(async () => {
      if (closed.current || (!finish && !unsent.current)) return null;
      const now = latest.current;
      unsent.current = false;
      setState('saving');
      let saved: string | null = null;
      let failed: boolean;
      try {
        const { data, error } = await saveSafetyRecord({ id: start.id, kind: start.kind, connectionId, clientLabel, ...now, finish });
        failed = !!error;
        saved = data ?? null;
      } catch { failed = true; }
      if (failed) {
        unsent.current = true;
        setState('failed');
        if (!warned.current || finish) notifySaveFailed();
        warned.current = true;
        return null;
      }
      warned.current = false;
      stored.current = true;
      if (finish) closed.current = true;
      setState(unsent.current ? 'saving' : 'saved');
      return saved;
    });
    queue.current = run;
    trackSafetySave(run);
    return run;
  }, [start.id, start.kind, connectionId, clientLabel]);

  const changed = useCallback(() => {
    if (closed.current || (!hasContent(latest.current.content) && !unsent.current && !stored.current)) return;
    unsent.current = true;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void send(); }, 800);
  }, [send]);

  const update = useCallback((patch: SafetyContent) => {
    latest.current = { ...latest.current, content: { ...latest.current.content, ...patch } };
    setContent(latest.current.content);
    changed();
  }, [changed]);

  const setReviewOn = useCallback((date: string | null) => {
    latest.current = { ...latest.current, reviewOn: date };
    setReviewOnState(date);
    changed();
  }, [changed]);

  const finish = useCallback(async () => {
    setFinishing(true);
    const savedAt = await send(true);
    setFinishing(false);
    return savedAt;
  }, [send]);

  /** Stops saving, for a draft that is being deleted. Resolves when nothing is on its way. */
  const stop = useCallback(async () => { await send(); closed.current = true; }, [send]);

  const sendRef = useRef(send);
  useEffect(() => { sendRef.current = send; }, [send]);
  useEffect(() => () => { if (unsent.current) void sendRef.current(); }, []);

  return { content, update, reviewOn, setReviewOn, state, finish, finishing, stop, flush: send };
}
