import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Sun, Moon, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Practice {
  moduleId: string;
  trackId: string;
  moduleTitle: string;
  trackName: string;
  exercise: string;
  timeAnchor?: string;
}

export function TodaysPractice() {
  const [practice, setPractice] = useState<Practice | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchTodaysPractice();
    }
  }, [user]);

  const fetchTodaysPractice = async () => {
    if (!user) return;

    try {
      // Get recent completions to find relevant modules
      const { data: completions } = await supabase
        .from('module_completions')
        .select('module_id')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(10);

      if (!completions || completions.length === 0) {
        // Fallback: Get first module from any track
        const { data: modules } = await supabase
          .from('modules')
          .select('id, title, track_id, exercise_text, time_anchor')
          .eq('status', 'published')
          .not('exercise_text', 'is', null)
          .order('order_index')
          .limit(5);

        if (modules && modules.length > 0) {
          // Use date to pick a consistent daily module
          const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
          const selectedModule = modules[dayOfYear % modules.length];
          
          const { data: track } = await supabase
            .from('tracks')
            .select('name')
            .eq('id', selectedModule.track_id)
            .single();

          setPractice({
            moduleId: selectedModule.id,
            trackId: selectedModule.track_id,
            moduleTitle: selectedModule.title,
            trackName: track?.name || '',
            exercise: extractExerciseSummary(selectedModule.exercise_text),
            timeAnchor: selectedModule.time_anchor || undefined,
          });
        }
      } else {
        // Get modules from recent completions
        const moduleIds = completions.map(c => c.module_id);
        const { data: modules } = await supabase
          .from('modules')
          .select('id, title, track_id, exercise_text, time_anchor')
          .in('id', moduleIds)
          .not('exercise_text', 'is', null);

        if (modules && modules.length > 0) {
          // Use date to pick a consistent daily module
          const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
          const selectedModule = modules[dayOfYear % modules.length];

          const { data: track } = await supabase
            .from('tracks')
            .select('name')
            .eq('id', selectedModule.track_id)
            .single();

          setPractice({
            moduleId: selectedModule.id,
            trackId: selectedModule.track_id,
            moduleTitle: selectedModule.title,
            trackName: track?.name || '',
            exercise: extractExerciseSummary(selectedModule.exercise_text),
            timeAnchor: selectedModule.time_anchor || undefined,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching today\'s practice:', error);
    } finally {
      setLoading(false);
    }
  };

  // Extract first meaningful sentence from exercise text
  const extractExerciseSummary = (text: string | null): string => {
    if (!text) return 'Practice a quick mindfulness exercise';
    
    // Try to get first paragraph or sentence
    const lines = text.split('\n').filter(l => l.trim());
    const firstLine = lines[0] || '';
    
    // If it's too long, truncate
    if (firstLine.length > 100) {
      return firstLine.substring(0, 97) + '...';
    }
    
    return firstLine || 'Practice a quick mindfulness exercise';
  };

  const getTimeIcon = () => {
    if (!practice?.timeAnchor) return <Clock className="h-3 w-3" />;
    if (practice.timeAnchor.toLowerCase().includes('morning')) return <Sun className="h-3 w-3" />;
    if (practice.timeAnchor.toLowerCase().includes('evening')) return <Moon className="h-3 w-3" />;
    return <Clock className="h-3 w-3" />;
  };

  if (loading) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-5">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-16 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!practice) {
    return null; // Don't show if no practice available
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          Today's Practice
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Time anchor badge */}
          {practice.timeAnchor && (
            <Badge variant="secondary" className="gap-1 text-xs">
              {getTimeIcon()}
              {practice.timeAnchor}
            </Badge>
          )}

          {/* Practice content */}
          <div>
            <p className="text-sm text-foreground leading-relaxed mb-1">
              {practice.exercise}
            </p>
            <p className="text-xs text-muted-foreground">
              From: {practice.moduleTitle}
            </p>
          </div>

          {/* Action button */}
          <Link to={`/tracks?trackId=${practice.trackId}&moduleId=${practice.moduleId}`}>
            <Button variant="soft" size="sm" className="w-full gap-2">
              Try Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
