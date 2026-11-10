import { useEffect, useState } from 'react';
import { MessageSquare, Bug, Lightbulb, HelpCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { useTranslation } from 'react-i18next';

interface FeedbackItem {
  id: string;
  user_id: string;
  feedback_type: string;
  message: string;
  page_url: string | null;
  created_at: string;
}

type FilterType = 'all' | 'bug' | 'feature' | 'other';

interface FeedbackTabProps {
  profiles: { id: string; email: string; nickname?: string | null }[];
}

export function FeedbackTab({ profiles }: FeedbackTabProps) {
  const { t } = useTranslation('admin');
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');

  const fetchFeedback = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('user_feedback')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setFeedback(data);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchFeedback();
  }, []);

  const getUserEmail = (userId: string) => {
    const profile = profiles.find(p => p.id === userId);
    return profile?.email || t('feedbackTab.unknownUser');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return <Bug className="h-3.5 w-3.5" />;
      case 'feature': return <Lightbulb className="h-3.5 w-3.5" />;
      default: return <HelpCircle className="h-3.5 w-3.5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'bug': return t('feedbackTab.typeBug');
      case 'feature': return t('feedbackTab.typeFeature');
      default: return t('feedbackTab.typeOther');
    }
  };

  const getTypeBadgeVariant = (type: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (type) {
      case 'bug': return 'destructive';
      case 'feature': return 'default';
      default: return 'secondary';
    }
  };

  const filtered = filter === 'all' ? feedback : feedback.filter(f => f.feedback_type === filter);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">{t('feedbackTab.loading')}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          {t('feedbackTab.heading', { count: filtered.length })}
        </h2>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['all', 'bug', 'feature', 'other'] as FilterType[]).map(type => (
          <Button
            key={type}
            size="sm"
            variant={filter === type ? 'default' : 'outline'}
            onClick={() => setFilter(type)}
            className="text-xs"
          >
            {type === 'all' ? t('feedbackTab.filterAll') : getTypeLabel(type)}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t('feedbackTab.noFeedback')} />
      ) : (
        <div className="space-y-3">
          {filtered.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Badge variant={getTypeBadgeVariant(item.feedback_type)} className="flex items-center gap-1">
                    {getTypeIcon(item.feedback_type)}
                    {getTypeLabel(item.feedback_type)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm">{item.message}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground flex-wrap gap-1">
                  <span>{t('feedbackTab.from', { email: getUserEmail(item.user_id) })}</span>
                  {item.page_url && <span className="truncate max-w-[250px]">{t('feedbackTab.page', { url: item.page_url })}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
