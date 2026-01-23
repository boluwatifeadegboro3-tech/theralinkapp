import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface Review {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  reviewer?: {
    nickname: string | null;
  };
}

interface TherapistReviewsProps {
  therapistId: string;
}

export function TherapistReviews({ therapistId }: TherapistReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ average: 0, count: 0 });

  useEffect(() => {
    fetchReviews();
  }, [therapistId]);

  const fetchReviews = async () => {
    setLoading(true);
    
    const { data, error } = await supabase
      .from('therapist_reviews')
      .select('id, rating, review_text, created_at, reviewer_user_id')
      .eq('therapist_user_id', therapistId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data && data.length > 0) {
      // Fetch reviewer nicknames
      const enrichedReviews: Review[] = [];
      for (const review of data) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('nickname')
          .eq('id', review.reviewer_user_id)
          .single();

        enrichedReviews.push({
          ...review,
          reviewer: profileData || undefined,
        });
      }

      setReviews(enrichedReviews);
      
      // Calculate stats
      const sum = data.reduce((acc, r) => acc + r.rating, 0);
      setStats({
        average: sum / data.length,
        count: data.length,
      });
    }
    
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        <div className="h-6 bg-muted rounded w-1/4" />
        <div className="h-20 bg-muted rounded" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div>
        <h3 className="font-semibold mb-2">Reviews</h3>
        <p className="text-sm text-muted-foreground">No reviews yet.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Reviews</h3>
        <div className="flex items-center gap-1">
          <Star className="w-5 h-5 text-warning fill-warning" />
          <span className="font-semibold">{stats.average.toFixed(1)}</span>
          <span className="text-muted-foreground">
            ({stats.count} review{stats.count !== 1 ? 's' : ''})
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="border-b border-border pb-4 last:border-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-sm font-medium">
                    {(review.reviewer?.nickname || 'A')[0].toUpperCase()}
                  </span>
                </div>
                <span className="font-medium">
                  {review.reviewer?.nickname || 'Anonymous'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= review.rating
                          ? 'text-warning fill-warning'
                          : 'text-muted'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {format(new Date(review.created_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
            {review.review_text && (
              <p className="text-muted-foreground text-sm">{review.review_text}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
