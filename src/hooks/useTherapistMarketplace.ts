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
  averageRating?: number;
  reviewCount?: number;
}

interface UseTherapistMarketplaceOptions {
  searchQuery?: string;
  specialties?: string[];
  minPrice?: number;
  maxPrice?: number;
  enabled?: boolean;
}

export function useTherapistMarketplace(options: UseTherapistMarketplaceOptions = {}) {
  const [therapists, setTherapists] = useState<TherapistData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState(options.searchQuery || '');

  // Debounce search query to prevent API calls on every keystroke
  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setDebouncedSearch(options.searchQuery || '');
      setIsSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [options.searchQuery]);

  const fetchTherapists = useCallback(async () => {
    if (options.enabled === false) {
      setLoading(false);
      return;
    }
    // Only show full loading on initial load, not during search
    if (therapists.length === 0) {
      setLoading(true);
    }
    setError(null);

    try {
      // Build query using secure view that excludes email
      let query = supabase
        .from('therapist_profiles_public')
        .select('id, nickname, therapist_bio, therapist_specialties, therapist_hourly_rate, therapist_available, therapist_verified, therapist_avatar_url, therapist_currency');

      // Apply filters
      if (options.minPrice !== undefined && options.minPrice > 0) {
        query = query.gte('therapist_hourly_rate', options.minPrice);
      }
      if (options.maxPrice !== undefined && options.maxPrice < 200) {
        query = query.lte('therapist_hourly_rate', options.maxPrice);
      }

      const { data, error: queryError } = await query.order('therapist_verified', { ascending: false });

      if (queryError) throw queryError;

      if (data) {
        // Filter by search query and specialties in memory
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

        // Fetch ratings for each therapist
        const enrichedTherapists: TherapistData[] = [];
        for (const therapist of filteredData) {
          const { data: reviews } = await supabase
            .from('therapist_reviews')
            .select('rating')
            .eq('therapist_user_id', therapist.id);

          let averageRating = 0;
          let reviewCount = 0;

          if (reviews && reviews.length > 0) {
            reviewCount = reviews.length;
            averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount;
          }

          enrichedTherapists.push({
            ...therapist,
            therapist_currency: (therapist as any).therapist_currency ?? null,
            averageRating,
            reviewCount,
          });
        }

        // Sort by rating (verified first, then by rating)
        enrichedTherapists.sort((a, b) => {
          if (a.therapist_verified !== b.therapist_verified) {
            return b.therapist_verified ? 1 : -1;
          }
          return (b.averageRating || 0) - (a.averageRating || 0);
        });

        setTherapists(enrichedTherapists);
      }
    } catch (err: any) {
      console.error('Error fetching therapists:', err);
      setError(err.message || 'Failed to load therapists');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, options.specialties, options.minPrice, options.maxPrice, options.enabled]);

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
