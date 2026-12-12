import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { dimensionScore, shownWellbeingScore, WELLBEING_DIMENSIONS, wellbeingScoreFor, type WellbeingKey } from '@/lib/wellbeing';

interface Row { wellbeing_inputs: unknown; created_at: string }

export interface ClientWellbeing {
  /** Canonical Wellbeing score (0–100), or null until 3 days have all five ratings. */
  score: number | null;
  /** Change against the 7 days before the last 7, when both weeks have a score. */
  change: number | null;
  /** Average of each rating over the last 14 days, on the same 0–100 scale. */
  dimensions: { key: WellbeingKey; label: string; value: number | null }[];
}

/**
 * The client's shared Wellbeing ratings, scored with the same formula the app
 * and emails use. Returns null while loading or if nothing is shared.
 */
export function useClientWellbeing(clientUserId: string | null | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['client-wellbeing', user?.id, clientUserId],
    enabled: !!user && !!clientUserId,
    staleTime: 60_000,
    queryFn: async (): Promise<ClientWellbeing | null> => {
      const { data, error } = await (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: Row[] | null; error: unknown }>)(
        'get_client_wellbeing_for_therapist',
        { p_therapist_id: user!.id, p_client_id: clientUserId, p_days: 30 },
      );
      if (error || !data?.length) return null;
      return summariseWellbeing(data, Date.now());
    },
  });
}

export function summariseWellbeing(rows: Row[], now: number): ClientWellbeing {
  const day = 86_400_000;
  const inRange = (r: Row, from: number, to: number) => { const t = Date.parse(r.created_at); return t >= now - from * day && t < now - to * day; };
  const last14 = rows.filter((r) => inRange(r, 14, -1));
  const thisWeek = rows.filter((r) => inRange(r, 7, -1));
  const lastWeek = rows.filter((r) => inRange(r, 14, 7));
  const score = shownWellbeingScore(last14);
  const a = wellbeingScoreFor(thisWeek);
  const b = wellbeingScoreFor(lastWeek);
  const dimensions = WELLBEING_DIMENSIONS.map(({ key, label }) => {
    const values = last14.map((r) => dimensionScore(r.wellbeing_inputs, key)).filter((v): v is number => v !== null);
    return { key, label, value: values.length ? Math.round(values.reduce((x, y) => x + y, 0) / values.length) : null };
  });
  return { score, change: score !== null && a !== null && b !== null ? a - b : null, dimensions };
}
