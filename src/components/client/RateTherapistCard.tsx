import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

interface RateTherapistCardProps {
  therapistUserId: string;
  therapistName: string;
}

/**
 * Lets a connected client rate their therapist at any time. One review per
 * client per therapist, editable afterwards — it feeds the public profile score.
 */
export function RateTherapistCard({ therapistUserId, therapistName }: RateTherapistCardProps) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const [existingId, setExistingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_reviews')
      .select('id, rating, review_text')
      .eq('therapist_user_id', therapistUserId)
      .eq('reviewer_user_id', user.id)
      .maybeSingle();
    if (data) {
      setExistingId(data.id);
      setRating(data.rating ?? 0);
      setText(data.review_text ?? '');
    }
  }, [user, therapistUserId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void load();
  }, [load]);

  const save = async () => {
    if (!user || rating < 1) return;
    setSaving(true);
    const payload = {
      therapist_user_id: therapistUserId,
      reviewer_user_id: user.id,
      rating,
      review_text: text.trim().slice(0, 600) || null,
    };
    const { error } = existingId
      ? await supabase.from('therapist_reviews').update(payload).eq('id', existingId)
      : await supabase.from('therapist_reviews').insert(payload);
    setSaving(false);

    if (error) {
      toast({
        title: t('rateTherapistCard.saveErrorTitle'),
        description: t('rateTherapistCard.saveErrorDescription'),
        variant: 'destructive',
      });
      return;
    }
    toast({ title: existingId ? t('rateTherapistCard.ratingUpdated') : t('rateTherapistCard.thankYou') });
    void load();
  };

  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Star className="h-4 w-4 text-primary" />
          {existingId ? t('rateTherapistCard.yourRating') : t('rateTherapistCard.rateName', { name: therapistName })}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-1" role="radiogroup" aria-label={t('rateTherapistCard.ratingAriaLabel')}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={t('rateTherapistCard.star', { count: value })}
              onClick={() => setRating(value)}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(0)}
              className="p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  value <= (hover || rating) ? 'text-warning fill-warning' : 'text-muted-foreground/40'
                }`}
              />
            </button>
          ))}
        </div>

        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={600}
          rows={3}
          placeholder={t('rateTherapistCard.commentPlaceholder')}
          className="resize-none"
        />

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {t('rateTherapistCard.anonymousNote')}
          </p>
          <Button size="sm" onClick={save} disabled={saving || rating < 1}>
            {saving ? t('rateTherapistCard.saving') : existingId ? t('rateTherapistCard.updateRating') : t('rateTherapistCard.submitRating')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
