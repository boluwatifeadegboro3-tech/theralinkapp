import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Pencil, BookOpen, Lock, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PagePurpose } from '@/components/layout/PagePurpose';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { ReflectionWriter } from '@/components/dashboard/ReflectionWriter';
import { EntryDetailDialog, type JournalEntryRow } from '@/components/journal';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface ReflectionEntry {
  id: string;
  mood_int: number;
  created_at: string;
  reflection_text: string;
  feeling_tags?: string[] | null;
  is_shared_with_therapist?: boolean;
}

const PRIVACY_BANNER_KEY = 'theralink_reflection_privacy_banner_seen';

type DateRange = '7' | '30' | '90' | 'all';

const moodEmoji = (mood: number) => {
  if (mood >= 8) return '😊';
  if (mood >= 6) return '🙂';
  if (mood >= 4) return '😐';
  if (mood >= 2) return '😟';
  return '😢';
};

export default function Reflections() {
  usePageMeta(PAGE_META.reflections);
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [entries, setEntries] = useState<ReflectionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [writerOpen, setWriterOpen] = useState(false);
  const [showPrivacyBanner, setShowPrivacyBanner] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntryRow | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    try {
      if (!localStorage.getItem(PRIVACY_BANNER_KEY)) setShowPrivacyBanner(true);
    } catch {}
  }, []);

  useEffect(() => {
    if (user) fetchReflections();
  }, [user, dateRange]);

  const fetchReflections = async () => {
    if (!user) return;
    setLoading(true);

    let query = supabase
      .from('check_ins')
      .select('id, mood_int, created_at, reflection_text, feeling_tags, is_shared_with_therapist')
      .eq('user_id', user.id)
      .not('reflection_text', 'is', null)
      .order('created_at', { ascending: false });

    if (dateRange !== 'all') {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(dateRange));
      query = query.gte('created_at', daysAgo.toISOString());
    }

    const { data } = await query;
    if (data) setEntries(data as ReflectionEntry[]);
    setLoading(false);
  };

  const toggleSharing = async (entry: ReflectionEntry) => {
    const next = !entry.is_shared_with_therapist;
    // Optimistic update
    setEntries((prev) =>
      prev.map((e) => (e.id === entry.id ? { ...e, is_shared_with_therapist: next } : e))
    );
    const { error } = await supabase
      .from('check_ins')
      .update({ is_shared_with_therapist: next })
      .eq('id', entry.id);
    if (error) {
      // Revert
      setEntries((prev) =>
        prev.map((e) => (e.id === entry.id ? { ...e, is_shared_with_therapist: !next } : e))
      );
      toast({ title: 'Could not update sharing', description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title: next ? 'Shared with your therapist' : 'Made private',
      description: next
        ? 'Your therapist can now see this reflection.'
        : 'This reflection is private to you again.',
    });
  };

  const dismissPrivacyBanner = () => {
    setShowPrivacyBanner(false);
    try { localStorage.setItem(PRIVACY_BANNER_KEY, '1'); } catch {}
  };

  const filtered = useMemo(() => {
    if (!search) return entries;
    const q = search.toLowerCase();
    return entries.filter(
      (e) =>
        e.reflection_text.toLowerCase().includes(q) ||
        e.feeling_tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [entries, search]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Link>
          </Button>
          <Button size="sm" onClick={() => setWriterOpen(true)} className="gap-1.5">
            <Pencil className="h-3.5 w-3.5" />
            Write reflection
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 pb-24 md:pb-8">
        <PagePurpose>Longer-form notes to make sense of what you're going through.</PagePurpose>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold mb-1">My Reflections</h1>
          <p className="text-muted-foreground text-sm">
            {entries.length} reflection{entries.length !== 1 ? 's' : ''} written
          </p>
        </div>

        {showPrivacyBanner && (
          <div className="mb-5 rounded-lg border border-primary/20 bg-primary/5 p-4 flex items-start gap-3">
            <Lock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="flex-1 text-sm">
              <p className="font-medium text-foreground">Your reflections are private by default</p>
              <p className="text-muted-foreground mt-1">
                Tap the lock on any entry to share it with your therapist. Locked entries stay only with you.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={dismissPrivacyBanner}>
              Got it
            </Button>
          </div>
        )}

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
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <BookOpen className="h-12 w-12 text-muted-foreground/40 mx-auto" />
            <div>
              <p className="text-muted-foreground font-medium">
                {search ? 'No reflections match your search' : 'No reflections yet'}
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                {search
                  ? 'Try a different search term'
                  : 'Start by writing your first reflection after a check-in.'}
              </p>
            </div>
            {!search && (
              <Button size="sm" onClick={() => setWriterOpen(true)} className="gap-1.5">
                <Pencil className="h-3.5 w-3.5" />
                Write your first reflection
              </Button>
            )}
            {search && (
              <Button variant="ghost" size="sm" onClick={() => setSearch('')}>
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((entry) => (
              <Card
                key={entry.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedEntry(entry as JournalEntryRow)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedEntry(entry as JournalEntryRow);
                  }
                }}
                className="overflow-hidden cursor-pointer transition-colors hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{moodEmoji(entry.mood_int)}</span>
                    <span className="text-sm font-medium text-foreground">
                      {format(new Date(entry.created_at), 'EEEE, MMMM d, yyyy')}
                    </span>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {format(new Date(entry.created_at), 'h:mm a')}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 gap-1"
                      onClick={(e) => { e.stopPropagation(); toggleSharing(entry); }}
                      aria-label={
                        entry.is_shared_with_therapist
                          ? 'Make private'
                          : 'Share with therapist'
                      }
                      title={
                        entry.is_shared_with_therapist
                          ? 'Shared with therapist — tap to make private'
                          : 'Private — tap to share with therapist'
                      }
                    >
                      {entry.is_shared_with_therapist ? (
                        <>
                          <Unlock className="h-3.5 w-3.5 text-primary" />
                          <span className="text-xs text-primary">Shared</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">Private</span>
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed line-clamp-4">
                    {entry.reflection_text}
                  </p>
                  {entry.feeling_tags && entry.feeling_tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {entry.feeling_tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        <NextStepFooter currentPage="journal" prefer={['check-in', 'companion', 'skill', 'circle']} />
      </main>

      <ReflectionWriter
        open={writerOpen}
        onOpenChange={(open) => {
          setWriterOpen(open);
          if (!open) fetchReflections();
        }}
      />
      <EntryDetailDialog
        entry={selectedEntry}
        open={!!selectedEntry}
        onOpenChange={(open) => { if (!open) setSelectedEntry(null); }}
        onToggleShare={(e) => { toggleSharing(e as ReflectionEntry); setSelectedEntry(null); }}
      />
      <MobileBottomNav />
    </div>
  );
}
