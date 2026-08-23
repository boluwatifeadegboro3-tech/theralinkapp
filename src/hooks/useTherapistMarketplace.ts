import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface TherapistData {
  id: string;
  nickname: string | null;
  therapist_bio: string | null;
  therapist_specialties: string[] | null;
  therapist_hourly_rate: number | null;
  therapist_available: boolean;
  therapist_verified: boolean;
  therapist_avatar_url: string | null;
  therapist_currency: string | null;
  lgbtq_affirming?: boolean | null;
  public_session_format?: string | null;
  free_consultation?: boolean | null;
  averageRating?: number;
  reviewCount?: number;
}

interface UseTherapistMarketplaceOptions {
  searchQuery?: string;
  specialties?: string[];
  minPrice?: number;
  maxPrice?: number;
}

export function useTherapistMarketplace(options: UseTherapistMarketplaceOptions = {}) {
  const [therapists, setTherapists] = useState<TherapistData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState(options.searchQuery || '');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(options.searchQuery || '');
    }, 300);
    return () => clearTimeout(timer);
  }, [options.searchQuery]);

  const fetchTherapists = useCallback(async () => {
    if (therapists.length === 0) {
      setLoading(true);
    }
    setError(null);

    try {
      let query = supabase
        .from('therapist_profiles_public')
        .select('id, nickname, therapist_bio, therapist_specialties, therapist_hourly_rate, therapist_available, therapist_verified, therapist_avatar_url, therapist_currency, lgbtq_affirming, public_session_format, free_consultation');

      if (options.minPrice !== undefined && options.minPrice > 0) {
        query = query.gte('therapist_hourly_rate', options.minPrice);
      }
      if (options.maxPrice !== undefined && options.maxPrice < 200) {
        query = query.lte('therapist_hourly_rate', options.maxPrice);
      }

      const { data, error: queryError } = await query.order('therapist_verified', { ascending: false });

      if (queryError) throw queryError;

      if (data) {
        let filteredData = data;

        if (debouncedSearch) {
          const search = debouncedSearch.toLowerCase();
          filteredData = filteredData.filter(t =>
            (t.nickname?.toLowerCase().includes(search)) ||
            (t.therapist_bio?.toLowerCase().includes(search)) ||
            (t.therapist_specialties?.some(s => s.toLowerCase().includes(search)))
          );
        }

        if (options.specialties && options.specialties.length > 0) {
          filteredData = filteredData.filter(t =>
            t.therapist_specialties?.some(s =>
              options.specialties!.includes(s)
            )
          );
        }

        // Aggregate ratings via SECURITY DEFINER RPC (no reviewer identity exposed)
        const therapistIds = filteredData.map(t => t.id);
        let reviewsByTherapist: Record<string, { total: number; count: number }> = {};

        if (therapistIds.length > 0) {
          const { data: aggregates } = await supabase.rpc('get_therapist_ratings_aggregate', {
            p_therapist_ids: therapistIds,
          });

          if (aggregates) {
            for (const a of aggregates as Array<{ therapist_user_id: string; avg_rating: number; review_count: number }>) {
              const count = Number(a.review_count);
              reviewsByTherapist[a.therapist_user_id] = {
                total: Number(a.avg_rating) * count,
                count,
              };
            }
          }
        }

        const enrichedTherapists: TherapistData[] = filteredData.map(therapist => {
          const rev = reviewsByTherapist[therapist.id];
          return {
            ...therapist,
            therapist_currency: (therapist as any).therapist_currency ?? null,
            averageRating: rev ? rev.total / rev.count : 0,
            reviewCount: rev ? rev.count : 0,
          };
        });

        enrichedTherapists.sort((a, b) => {
          if (a.therapist_available !== b.therapist_available) {
            return a.therapist_available ? -1 : 1;
          }
          if ((b.averageRating || 0) !== (a.averageRating || 0)) {
            return (b.averageRating || 0) - (a.averageRating || 0);
          }
          return (a.therapist_hourly_rate ?? Number.MAX_SAFE_INTEGER) - (b.therapist_hourly_rate ?? Number.MAX_SAFE_INTEGER);
        });

        setTherapists(enrichedTherapists);
      }
    } catch (err: any) {
      console.error('Error fetching therapists:', err);
      setError(err.message || 'Failed to load therapists');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, options.specialties, options.minPrice, options.maxPrice]);

  useEffect(() => {
    fetchTherapists();
  }, [fetchTherapists]);

  return {
    therapists,
    loading,
    error,
    refreshData: fetchTherapists,
  };
}
