import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, List, Search, Filter, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { JournalEntry, MoodCalendar } from '@/components/journal';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PagePurpose } from '@/components/layout/PagePurpose';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
}

type DateRange = '7' | '30' | '90' | 'all';
type MoodFilter = 'all' | 'happy' | 'neutral' | 'struggling';
type ViewMode = 'all' | 'reflections';

export default function Journal() {
  usePageMeta(PAGE_META.journal);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'calendar' | 'list'>('list');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>('30');
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('all');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) fetchCheckIns();
  }, [user, dateRange]);

  const fetchCheckIns = async () => {
    if (!user) return;
    setLoading(true);

    let query = supabase
      .from('check_ins')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (dateRange !== 'all') {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(dateRange));
      query = query.gte('created_at', daysAgo.toISOString());
    }

    const { data } = await query;
    if (data) setCheckIns(data);
    setLoading(false);
  };

  const filteredCheckIns = useMemo(() => {
    return checkIns.filter((c) => {
      // Reflections-only filter
      if (viewMode === 'reflections' && !c.reflection_text) return false;

      // Search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesReflection = c.reflection_text?.toLowerCase().includes(searchLower);
        const matchesTags = c.feeling_tags?.some(tag => tag.toLowerCase().includes(searchLower));
        if (!matchesReflection && !matchesTags) return false;
      }

      // Mood filter
      if (moodFilter !== 'all') {
        if (moodFilter === 'happy' && c.mood_int < 7) return false;
        if (moodFilter === 'neutral' && (c.mood_int < 4 || c.mood_int > 6)) return false;
        if (moodFilter === 'struggling' && c.mood_int > 3) return false;
      }

      return true;
    });
  }, [checkIns, search, moodFilter, viewMode]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Link>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={view === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setView('list')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={view === 'calendar' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setView('calendar')}
            >
              <Calendar className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 pb-24 md:pb-8">
        <PagePurpose>Get your thoughts out of your head. A private space to process and reflect on your experiences.</PagePurpose>
        <div className="mb-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold mb-1">Journal</h1>
              <p className="text-muted-foreground text-sm">
                {checkIns.length} check-ins recorded
              </p>
            </div>
            <Button asChild className="shrink-0 gap-2">
              <Link to="/journal/new">
                <PenLine className="h-4 w-4" />
                New entry
              </Link>
            </Button>
          </div>
          <div className="flex gap-2 mt-3">
            <Button
              variant={viewMode === 'all' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('all')}
            >
              All entries
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
            >
              <Link to="/reflections">📝 View Reflections</Link>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search reflections..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
          <Select value={moodFilter} onValueChange={(v) => setMoodFilter(v as MoodFilter)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All moods</SelectItem>
              <SelectItem value="happy">Happy (7-10)</SelectItem>
              <SelectItem value="neutral">Neutral (4-6)</SelectItem>
              <SelectItem value="struggling">Struggling (1-3)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {view === 'calendar' ? (
          <MoodCalendar checkIns={filteredCheckIns} />
        ) : (
          <div className="space-y-4">
            {filteredCheckIns.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No check-ins found</p>
                {(search || moodFilter !== 'all') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSearch(''); setMoodFilter('all'); }}
                    className="mt-2"
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            ) : (
              filteredCheckIns.map((checkIn) => (
                <JournalEntry key={checkIn.id} checkIn={checkIn} />
              ))
            )}
          </div>
        )}
        <NextStepFooter currentPage="journal" prefer={['check-in', 'companion', 'skill', 'circle']} />
      </main>

      <MobileBottomNav />
    </div>
  );
}
