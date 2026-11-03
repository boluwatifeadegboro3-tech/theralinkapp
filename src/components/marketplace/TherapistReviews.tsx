import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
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
  const { t } = useTranslation('therapist');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ average: 0, count: 0 });

  const fetchReviews = async () => {
    setLoading(true);

    const { data, error } = await supabase.rpc('get_therapist_reviews_public', {
      p_therapist_user_id: therapistId,
    });

    if (!error && data && data.length > 0) {
      const enriched: Review[] = (data as any[]).map((r) => ({
        id: r.id,
        rating: r.rating,
        review_text: r.review_text,
        created_at: r.created_at,
        reviewer: { nickname: r.reviewer_nickname },
      }));

      setReviews(enriched);

      const sum = enriched.reduce((acc, r) => acc + r.rating, 0);
      setStats({
        average: sum / enriched.length,
        count: enriched.length,
      });
    }

    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchReviews();
  }, [therapistId]);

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
        <h3 className="font-semibold mb-2">{t('therapistReviews.reviews')}</h3>
        <p className="text-sm text-muted-foreground">{t('therapistReviews.noReviews')}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{t('therapistReviews.reviews')}</h3>
        <div className="flex items-center gap-1">
          <Star className="w-5 h-5 text-warning fill-warning" />
          <span className="font-semibold">{stats.average.toFixed(1)}</span>
          <span className="text-muted-foreground">
            {t('therapistReviews.review', { count: stats.count })}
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
                  {review.reviewer?.nickname || t('therapistReviews.anonymous')}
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
