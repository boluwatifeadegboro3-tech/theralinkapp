import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bookmark, BookOpen, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface BookmarkedModule {
  id: string;
  moduleId: string;
  moduleTitle: string;
  trackName: string;
  trackId: string;
}

export function FavoritesSection() {
  const { t } = useTranslation('dashboard');
  const [bookmarks, setBookmarks] = useState<BookmarkedModule[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchBookmarks();
    }
  }, [user]);

  const fetchBookmarks = async () => {
    if (!user) return;

    try {
      // Fetch bookmarks with module and track info
      const { data: bookmarkData } = await supabase
        .from('user_module_bookmarks')
        .select('id, module_id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (!bookmarkData || bookmarkData.length === 0) {
        setBookmarks([]);
        setLoading(false);
        return;
      }

      // Fetch module details
      const moduleIds = bookmarkData.map(b => b.module_id);
      const { data: moduleData } = await supabase
        .from('modules')
        .select('id, title, track_id')
        .in('id', moduleIds);

      if (!moduleData) {
        setLoading(false);
        return;
      }

      // Fetch track names
      const trackIds = [...new Set(moduleData.map(m => m.track_id))];
      const { data: trackData } = await supabase
        .from('tracks')
        .select('id, name')
        .in('id', trackIds);

      // Combine data
      const combined = bookmarkData.map(bookmark => {
        const module = moduleData.find(m => m.id === bookmark.module_id);
        const track = trackData?.find(t => t.id === module?.track_id);
        
        return {
          id: bookmark.id,
          moduleId: bookmark.module_id,
          moduleTitle: module?.title || 'Unknown Module',
          trackName: track?.name || 'Unknown Track',
          trackId: module?.track_id || '',
        };
      });

      setBookmarks(combined);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-5">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-10 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (bookmarks.length === 0) {
    return null; // Don't show empty section
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bookmark className="h-4 w-4 text-primary" />
          Saved Modules
          <FeatureInfo info={t('featureInfo.favorites')} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {bookmarks.map((bookmark) => (
          <Link
            key={bookmark.id}
            to="/tracks"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
          >
            <div className="p-2 rounded-md bg-primary/10">
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {bookmark.moduleTitle}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {bookmark.trackName}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
