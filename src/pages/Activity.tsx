import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Flame, BookOpen, Brain, Wind, CheckCircle, MessageSquare, Lightbulb, Star, Clock, Tag } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useActivityFeed, ActivityType, ActivityItem, DateRange } from '@/hooks/useActivityFeed';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Index 0 unused; indices 1–10 map to mood_int values
const MOOD_EMOJI = ['', '😢', '😢', '😟', '😟', '😐', '😐', '🙂', '🙂', '😊', '😊'];

const FILTER_TABS: { value: ActivityType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'check-in', label: 'Check-ins' },
  { value: 'reflection', label: 'Reflections' },
  { value: 'skill', label: 'Skills' },
  { value: 'spiral', label: 'Spirals' },
  { value: 'module', label: 'Modules' },
  { value: 'thought-challenge', label: 'Challenges' },
];

const DATE_RANGES: { value: DateRange; label: string }[] = [
  { value: 7, label: '7d' },
  { value: 30, label: '30d' },
  { value: 90, label: '90d' },
  { value: 'all', label: 'All' },
];

function CheckInCard({ data }: { data: Record<string, any> }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-2xl">{MOOD_EMOJI[data.mood_int] || '😐'}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-foreground">Mood {data.mood_int}/10</span>
          <span className="text-muted-foreground">• Stress {data.stress_int}/10</span>
        </div>
        {data.feeling_tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {data.feeling_tags.slice(0, 4).map((tag: string) => (
              <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ReflectionCard({ data }: { data: Record<string, any> }) {
  return (
    <div className="flex items-start gap-3">
      <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-sm text-foreground line-clamp-2">{data.text}</p>
        {data.mood_int && <span className="text-xs text-muted-foreground">Mood: {MOOD_EMOJI[data.mood_int]}</span>}
      </div>
    </div>
  );
}

function SkillCard({ data }: { data: Record<string, any> }) {
  const mins = data.duration_seconds ? Math.round(data.duration_seconds / 60) : null;
  return (
    <div className="flex items-center gap-3">
      <Wind className="h-5 w-5 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{data.skill_name}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {mins != null && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{mins}m</span>}
          {data.confidence_rating && (
            <span className="flex items-center gap-0.5">
              {Array.from({ length: data.confidence_rating }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-primary text-primary" />
              ))}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function SpiralCard({ data }: { data: Record<string, any> }) {
  return (
    <div className="flex items-start gap-3">
      <Brain className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
      <div className="min-w-0">
        {data.trigger_tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-1">
            {data.trigger_tags.slice(0, 3).map((t: string) => (
              <Badge key={t} variant="outline" className="text-xs"><Tag className="h-2.5 w-2.5 mr-0.5" />{t}</Badge>
            ))}
          </div>
        )}
        {data.selected_action && <p className="text-sm text-foreground">{data.selected_action}</p>}
        <span className="text-xs text-muted-foreground">
          {data.state_stabilised ? '✅ Stabilised' : '🔄 In progress'}
        </span>
      </div>
    </div>
  );
}

function ModuleCard({ data }: { data: Record<string, any> }) {
  return (
    <div className="flex items-center gap-3">
      <CheckCircle className="h-5 w-5 text-primary shrink-0" />
      <p className="text-sm font-medium text-foreground">{data.title}</p>
    </div>
  );
}

function ThoughtChallengeCard({ data }: { data: Record<string, any> }) {
  return (
    <div className="flex items-start gap-3">
      <Lightbulb className="h-5 w-5 text-accent-foreground mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-sm text-foreground line-clamp-1">{data.situation}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
          {data.emotion && <Badge variant="secondary" className="text-xs">{data.emotion}</Badge>}
        </div>
        {data.balanced_thought && <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">"{data.balanced_thought}"</p>}
      </div>
    </div>
  );
}

function ActivityCard({ item }: { item: ActivityItem }) {
  const time = new Date(item.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const renderers: Record<ActivityType, React.FC<{ data: Record<string, any> }>> = {
    'check-in': CheckInCard,
    'reflection': ReflectionCard,
    'skill': SkillCard,
    'spiral': SpiralCard,
    'module': ModuleCard,
    'thought-challenge': ThoughtChallengeCard,
  };
  const Renderer = renderers[item.type];

  return (
    <Card className="border-border/50">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-muted-foreground">{time}</span>
          <Badge variant="outline" className="text-xs capitalize">{item.type.replace('-', ' ')}</Badge>
        </div>
        <Renderer data={item.data} />
      </CardContent>
    </Card>
  );
}

export default function Activity() {
  usePageMeta(PAGE_META.activity);
  const [filter, setFilter] = useState<ActivityType | 'all'>('all');
  const [dateRange, setDateRange] = useState<DateRange>(30);
  const { grouped, streak, milestone, loading } = useActivityFeed(dateRange, filter);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon" className="shrink-0" aria-label="Back to dashboard">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-foreground">Activity & Streak</h1>
        </div>

        {/* Streak display */}
        <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-muted/50 border border-border">
          <div className="flex items-center justify-center h-14 w-14 rounded-full bg-primary/10">
            <Flame className="h-8 w-8 text-primary" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-foreground">{streak}</span>
              <span className="text-sm text-muted-foreground">day streak</span>
            </div>
            {milestone && (
              <Badge variant="secondary" className="mt-1">🏅 {milestone} milestone</Badge>
            )}
          </div>
        </div>

        {/* Date range selector */}
        <div className="flex items-center gap-2 mb-4">
          {DATE_RANGES.map(r => (
            <Button
              key={r.value}
              variant={dateRange === r.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDateRange(r.value)}
              className="text-xs"
            >
              {r.label}
            </Button>
          ))}
        </div>

        {/* Filter tabs */}
        <Tabs value={filter} onValueChange={(v) => setFilter(v as ActivityType | 'all')} className="mb-6">
          <TabsList className="w-full flex-wrap h-auto gap-1 bg-transparent p-0">
            {FILTER_TABS.map(tab => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Timeline */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No activities found for this period.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([label, items]) => (
              <div key={label}>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 sticky top-0 bg-background py-1">{label}</h3>
                <div className="space-y-2">
                  {items.map(item => (
                    <ActivityCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
