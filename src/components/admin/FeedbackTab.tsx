import { HelpfulnessRanking } from './HelpfulnessRanking';
import { useEffect, useState } from 'react';
import { MessageSquare, Bug, Lightbulb, HelpCircle, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { BrandLoader } from '@/components/BrandLoader';

interface FeedbackItem {
  id: string;
  user_id: string;
  feedback_type: string;
  message: string;
  page_url: string | null;
  created_at: string;
}

type FilterType = 'all' | 'helpfulness' | 'bug' | 'feature' | 'other';

export function matchesFeedbackFilter(item: FeedbackItem, filter: FilterType, search: string, identity: string) {
  const helpfulness = item.feedback_type.endsWith('_helpful') || item.feedback_type.endsWith('_helpful_note');
  const matchesType = filter === 'all' || (filter === 'helpfulness' ? helpfulness : filter === 'other' ? !helpfulness && !['bug', 'feature'].includes(item.feedback_type) : item.feedback_type === filter);
  return matchesType && `${item.message} ${item.feedback_type} ${item.page_url ?? ''} ${identity}`.toLowerCase().includes(search.trim().toLowerCase());
}

interface FeedbackTabProps {
  profiles: { id: string; email: string; nickname?: string | null }[];
}

export function FeedbackTab({ profiles }: FeedbackTabProps) {
  const { t } = useTranslation('admin');
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState(false);

  const fetchFeedback = async () => {
    setRefreshKey(k => k + 1);
    setLoading(true);
    setError(false);
    const { data, error: fetchError } = await supabase
      .from('user_feedback')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setFeedback(data);
    if (fetchError) setError(true);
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
      case 'helpfulness': return t('feedbackTab.typeHelpfulness', 'Helpfulness');
      case 'programme_helpful': return t('feedbackTab.typeProgramme', 'Programme feedback');
      case 'tool_helpful': return t('feedbackTab.typeTool', 'Tool feedback');
      case 'tool_helpful_note': return t('feedbackTab.typeNote', 'Improvement note');
      case 'moment_helpful': return t('feedbackTab.typeMoment', 'Moment feedback');
      case 'checkin_helpful': return t('feedbackTab.typeCheckin', 'Check-in feedback');
      case 'action_helpful': return t('feedbackTab.typeFocus', 'Action feedback');
      case 'weekly_helpful': return t('feedbackTab.typeWeekly', 'Weekly feedback');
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

  const filtered = feedback.filter(item => matchesFeedbackFilter(item, filter, search, getUserEmail(item.user_id)));

  if (loading) {
    return <div className="flex justify-center py-8"><BrandLoader size="sm" /></div>;
  }

  return (
    <div className="space-y-4">
      <HelpfulnessRanking refreshKey={refreshKey} />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          {t('feedbackTab.heading', { count: filtered.length })}
        </h2>
        <Button variant="ghost" size="icon" aria-label="Refresh feedback" title="Refresh feedback" onClick={() => void fetchFeedback()}><RefreshCw className="h-4 w-4" /></Button>
      </div>

      <Input type="search" aria-label="Search feedback" placeholder="Search feedback, feature or user" value={search} onChange={event => setSearch(event.target.value)} />
      {error && <p role="alert" className="text-sm text-destructive">Feedback could not be loaded. Please refresh to try again.</p>}

      <div className="flex gap-2 flex-wrap">
        {(['all', 'helpfulness', 'bug', 'feature', 'other'] as FilterType[]).map(type => (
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
                <p className="text-sm break-words">{item.message}</p>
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
