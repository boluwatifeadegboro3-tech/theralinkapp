import { useCallback, useEffect, useState } from 'react';
import { fetchSavedSessionFee, type SavedSessionFee } from '@/lib/sessionFee';

/** A therapist's one saved session fee (null = fee not set; amount 0 = explicitly free). `failed` means it could not be read. */
export function useSavedSessionFee(therapistId: string | null | undefined) {
  const [fee, setFee] = useState<SavedSessionFee | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    if (!therapistId) { setFee(null); setLoading(false); return; }
    setLoading(true);
    setFee(null);
    try {
      setFee(await fetchSavedSessionFee(therapistId));
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [therapistId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call
    void reload();
  }, [reload]);

  return { fee, loading, failed, reload };
}
